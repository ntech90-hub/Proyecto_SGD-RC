using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Entities;

namespace SGD_RC.Domain.Documentos.Repositories;

public interface ISmbStorageService
{
    Task<Result<(string RutaRelativa, string HashSha256, long TamanoBytes)>> GuardarArchivoAsync(
        string territorialCodigo,
        string snies,
        string codigoTrd,
        string versionEtiqueta,
        string extension,
        Stream contenido,
        CancellationToken cancellationToken = default);

    Task<Result<Stream>> AbrirLecturaVerificadaAsync(
        string rutaRelativa,
        string hashEsperadoSha256,
        CancellationToken cancellationToken = default);
}