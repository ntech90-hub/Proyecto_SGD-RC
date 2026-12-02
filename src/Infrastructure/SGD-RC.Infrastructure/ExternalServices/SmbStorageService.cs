using System.Security.Cryptography;
using Microsoft.Extensions.Options;
using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Repositories;

namespace SGD_RC.Infrastructure.ExternalServices;

public sealed class SmbStorageOptions
{
    public const string SectionName = "SmbStorage";
    public string RootPath { get; init; } = @"\\servidor-esap\SGDRC_Repositorio$";
}

public sealed class SmbStorageService(IOptions<SmbStorageOptions> options) : ISmbStorageService
{
    private readonly string _rootPath = Path.GetFullPath(options.Value.RootPath);

    public async Task<Result<(string RutaRelativa, string HashSha256, long TamanoBytes)>> GuardarArchivoAsync(
        string territorialCodigo,
        string snies,
        string codigoTrd,
        string versionEtiqueta,
        string extension,
        Stream contenido,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var relDir = Path.Combine(territorialCodigo, snies, codigoTrd);
            var fullDir = Path.GetFullPath(Path.Combine(_rootPath, relDir));

            if (!fullDir.StartsWith(_rootPath, StringComparison.OrdinalIgnoreCase))
                return Result.Failure<(string, string, long)>(Error.Forbidden("Smb.PathTraversal", "Ruta inválida detectada."));

            Directory.CreateDirectory(fullDir);

            var fileName = $"{territorialCodigo}_{snies}_{codigoTrd}_{DateTime.UtcNow:yyyy}_{versionEtiqueta}{extension.ToLowerInvariant()}";
            var finalPath = Path.Combine(fullDir, fileName);
            var tempPath = Path.Combine(fullDir, $"{fileName}.{Guid.NewGuid():N}.tmp");

            using var hasher = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            long totalBytes = 0;
            byte[] buffer = new byte[81920];

            await using (var fs = new FileStream(tempPath, FileMode.CreateNew, FileAccess.Write, FileShare.None, 81920, useAsync: true))
            {
                int bytesRead;
                while ((bytesRead = await contenido.ReadAsync(buffer, cancellationToken)) > 0)
                {
                    hasher.AppendData(buffer.AsSpan(0, bytesRead));
                    await fs.WriteAsync(buffer.AsMemory(0, bytesRead), cancellationToken);
                    totalBytes += bytesRead;
                }
            }

            File.Move(tempPath, finalPath, overwrite: true);
            File.SetAttributes(finalPath, File.GetAttributes(finalPath) | FileAttributes.ReadOnly);

            var hashHex = Convert.ToHexString(hasher.GetHashAndReset()).ToLowerInvariant();
            var rutaRelativa = Path.Combine(relDir, fileName).Replace('\\', '/');

            return Result.Success((rutaRelativa, hashHex, totalBytes));
        }
        catch (Exception ex)
        {
            return Result.Failure<(string, string, long)>(Error.Failure("Smb.WriteError", $"Error escribiendo en SMB: {ex.Message}"));
        }
    }

    public async Task<Result<Stream>> AbrirLecturaVerificadaAsync(
        string rutaRelativa,
        string hashEsperadoSha256,
        CancellationToken cancellationToken = default)
    {
        var fullPath = Path.GetFullPath(Path.Combine(_rootPath, rutaRelativa));
        if (!fullPath.StartsWith(_rootPath, StringComparison.OrdinalIgnoreCase))
            return Result.Failure<Stream>(Error.Forbidden("Smb.PathTraversal", "Ruta inválida."));

        if (!File.Exists(fullPath))
            return Result.Failure<Stream>(Error.NotFound("Smb.NotFound", "Archivo no encontrado en el repositorio SMB."));

        await using var hashStream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true);
        var hashActual = Convert.ToHexString(await SHA256.HashDataAsync(hashStream, cancellationToken)).ToLowerInvariant();

        if (!string.Equals(hashActual, hashEsperadoSha256, StringComparison.OrdinalIgnoreCase))
            return Result.Failure<Stream>(Error.Conflict("Smb.HashMismatch", "¡ARCHIVO ALTERADO! El hash SHA-256 físico no coincide con el registro oficial."));

        var streamSalida = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 81920, useAsync: true);
        return Result.Success<Stream>(streamSalida);
    }
}