using System.Security.Cryptography;
using Microsoft.Extensions.Options;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Infrastructure.Storage;
/// <summary>
/// Representa la entidad o concepto de NetworkStorageOptions utilizado por la aplicación.
/// </summary>
public sealed class NetworkStorageOptions
{
    public const string SectionName = "NetworkStorage";
    /// <summary>
    /// Obtiene o establece el valor de RootUncPath.
    /// </summary>
    public string RootUncPath { get; set; } = Path.Combine(Path.GetTempPath(), "SGDRC_ESAP_Repo");
}
public sealed class NetworkShareStorageService(IOptions<NetworkStorageOptions> options)
    : INetworkShareStorage
{
    private string GetStorageRootFullPath()
    {
        var configuredRoot = string.IsNullOrWhiteSpace(options.Value.RootUncPath)
            ? Path.Combine(Path.GetTempPath(), "SGDRC_ESAP_Repo")
            : options.Value.RootUncPath;

        return Path.GetFullPath(configuredRoot);
    }

    private string GetSafeFullPath(string relativePath)
    {
        var root = GetStorageRootFullPath();
        var combined = Path.GetFullPath(Path.Combine(root, relativePath));
        if (!combined.StartsWith(root, StringComparison.OrdinalIgnoreCase))
            throw new TrdValidationException("Ruta de almacenamiento fuera del perímetro institucional (Path Traversal bloqueado).");

        return combined;
    }

    private void EnsureStorageRootAvailable()
    {
        var root = GetStorageRootFullPath();
        if (!Directory.Exists(root))
            throw new DirectoryNotFoundException($"El recurso de almacenamiento institucional no está disponible en '{root}'.");
    }
    /// <summary>
    /// Ejecuta la operación asociada con SaveStreamAtomicallyAsync.
    /// </summary>
    public async Task<StoredFileResult> SaveStreamAtomicallyAsync(
        Stream sourceStream,
        string relativeFolderPath,
        string officialFilename,
        CancellationToken cancellationToken)
    {
        var relativeTarget = Path.Combine(relativeFolderPath, officialFilename);
        var finalPath = GetSafeFullPath(relativeTarget);
        var targetDirectory = Path.GetDirectoryName(finalPath)!;
        Directory.CreateDirectory(targetDirectory);

        if (File.Exists(finalPath))
            throw new StorageCollisionException(officialFilename);

        var tempPath = Path.Combine(targetDirectory, $".{Guid.NewGuid():N}.tmp");

        try
        {
            using var sha256 = SHA256.Create();
            long totalBytes = 0;

            await using (var fs = new FileStream(tempPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
            await using (var crypto = new CryptoStream(fs, sha256, CryptoStreamMode.Write))
            {
                var buffer = new byte[81920];
                int read;
                while ((read = await sourceStream.ReadAsync(buffer, cancellationToken)) > 0)
                {
                    await crypto.WriteAsync(buffer.AsMemory(0, read), cancellationToken);
                    totalBytes += read;
                }
                await crypto.FlushFinalBlockAsync(cancellationToken);
            }

            var hexHash = Convert.ToHexString(sha256.Hash!).ToLowerInvariant();
            File.Move(tempPath, finalPath, overwrite: false);

            return new StoredFileResult(relativeTarget.Replace('\\', '/'), hexHash, totalBytes);
        }
        catch
        {
            if (File.Exists(tempPath))
                File.Delete(tempPath);
            throw;
        }
    }
    /// <summary>
    /// Ejecuta la operación asociada con OpenReadAsync.
    /// </summary>
    public Task<Stream> OpenReadAsync(string relativeUncPath, CancellationToken cancellationToken)
    {
        EnsureStorageRootAvailable();
        var fullPath = GetSafeFullPath(relativeUncPath);
        if (!File.Exists(fullPath))
            throw new FileNotFoundException($"No existe el binario institucional en ruta '{relativeUncPath}'.");

        Stream stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true);
        return Task.FromResult(stream);
    }
    /// <summary>
    /// Ejecuta la operación asociada con VerifyFileHashAsync.
    /// </summary>
    public async Task<bool> VerifyFileHashAsync(string relativeUncPath, string expectedSha256, CancellationToken cancellationToken)
    {
        EnsureStorageRootAvailable();
        var fullPath = GetSafeFullPath(relativeUncPath);
        if (!File.Exists(fullPath))
            return false;

        await using var fs = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true);
        var hash = await SHA256.HashDataAsync(fs, cancellationToken);
        var actualHex = Convert.ToHexString(hash).ToLowerInvariant();
        return string.Equals(actualHex, expectedSha256, StringComparison.OrdinalIgnoreCase);
    }
}
