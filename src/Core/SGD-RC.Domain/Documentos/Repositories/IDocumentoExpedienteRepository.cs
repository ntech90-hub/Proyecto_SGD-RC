using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Entities;

namespace SGD_RC.Domain.Documentos.Repositories;

public interface IDocumentoExpedienteRepository
{
    Task<DocumentoExpediente?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<DocumentoExpediente>> GetByExpedienteIdAsync(Guid expedienteId, CancellationToken cancellationToken = default);
    Task AddAsync(DocumentoExpediente documento, CancellationToken cancellationToken = default);
}