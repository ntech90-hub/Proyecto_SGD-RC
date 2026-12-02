using FluentValidation;
using SGD_RC.Application.Abstractions.Clock;
using SGD_RC.Application.Abstractions.Messaging;
using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Entities;
using SGD_RC.Domain.Documentos.Repositories;
using SGD_RC.Domain.Documentos.ValueObjects;

namespace SGD_RC.Application.Documentos.Commands.CargarDocumentoInicial;

public sealed class CargarDocumentoInicialCommandHandler(
    IDocumentoExpedienteRepository repository,
    ISmbStorageService storageService,
    IDateTimeProvider clock) : ICommandHandler<CargarDocumentoInicialCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CargarDocumentoInicialCommand request, CancellationToken cancellationToken)
    {
        var storeResult = await storageService.GuardarArchivoAsync(
            request.TerritorialCodigo,
            request.Snies,
            request.CodigoTrd,
            DocumentVersion.InitialDraft.ToString(),
            request.Extension,
            request.ContenidoArchivo,
            cancellationToken);

        if (storeResult.IsFailure)
            return Result.Failure<Guid>(storeResult.Error);

        var hashResult = Sha256Hash.Create(storeResult.Value.HashSha256);
        if (hashResult.IsFailure)
            return Result.Failure<Guid>(hashResult.Error);

        var docResult = DocumentoExpediente.Crear(
            request.ExpedienteId,
            request.CodigoTrd,
            request.CondicionDecreto1330,
            storeResult.Value.RutaRelativa,
            hashResult.Value,
            storeResult.Value.TamanoBytes,
            request.Comentario,
            request.UsuarioSol,
            clock.UtcNow);

        if (docResult.IsFailure)
            return Result.Failure<Guid>(docResult.Error);

        await repository.AddAsync(docResult.Value, cancellationToken);
        return Result.Success(docResult.Value.Id);
    }
}