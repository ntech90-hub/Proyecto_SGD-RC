using FluentValidation;
using MediatR;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;
using SGDRC.Domain.ValueObjects;

namespace SGDRC.Application.Features.Reviews;
/// <summary>
/// Representa la entidad o concepto de SubmitForReviewCommand utilizado por la aplicación.
/// </summary>
public sealed record SubmitForReviewCommand(Guid DocumentId) : IRequest<Unit>;
/// <summary>
/// Representa la entidad o concepto de SubmitForReviewHandler utilizado por la aplicación.
/// </summary>
public sealed class SubmitForReviewHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<SubmitForReviewCommand, Unit>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<Unit> Handle(SubmitForReviewCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        doc.SubmitForReview(currentUser.UserId);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "ENVIO_A_REVISION",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Enviado a Bandeja de Revisión en versión {doc.CurrentVersionTag}.",
            null,
            ct);

        return Unit.Value;
    }
}
/// <summary>
/// Representa la entidad o concepto de ReturnDocumentCommand utilizado por la aplicación.
/// </summary>
public sealed record ReturnDocumentCommand(Guid DocumentId, string Observation) : IRequest<Unit>;
/// <summary>
/// Representa la entidad o concepto de ReturnDocumentValidator utilizado por la aplicación.
/// </summary>
public sealed class ReturnDocumentValidator : AbstractValidator<ReturnDocumentCommand>
{
    /// <summary>
    /// Ejecuta la operación asociada con ReturnDocumentValidator.
    /// </summary>
    public ReturnDocumentValidator()
    {
        RuleFor(x => x.Observation)
            .NotEmpty()
            .MinimumLength(15)
            .WithMessage("Para devolver un documento se exige una observación técnica mínima de 15 caracteres.");
    }
}
/// <summary>
/// Representa la entidad o concepto de ReturnDocumentHandler utilizado por la aplicación.
/// </summary>
public sealed class ReturnDocumentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<ReturnDocumentCommand, Unit>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<Unit> Handle(ReturnDocumentCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        doc.ReturnWithObservations(cmd.Observation);
        db.Add(new DocumentComment
        {
            Id = Guid.NewGuid(),
            DocumentRecordId = doc.Id,
            AuthorUserId = currentUser.UserId,
            AuthorRoleName = currentUser.RoleName,
            CommentType = CommentType.Devolucion,
            Body = cmd.Observation.Trim(),
            CreatedAtUtc = DateTimeOffset.UtcNow
        });

        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "DEVOLUCION_OBSERVACIONES",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Devuelto con observaciones por {currentUser.FullName}: {cmd.Observation.Trim()}",
            null,
            ct);

        return Unit.Value;
    }
}
/// <summary>
/// Representa la entidad o concepto de ApproveDocumentCommand utilizado por la aplicación.
/// </summary>
public sealed record ApproveDocumentCommand(Guid DocumentId, string? ApprovalNote) : IRequest<string>;
/// <summary>
/// Representa la entidad o concepto de ApproveDocumentHandler utilizado por la aplicación.
/// </summary>
public sealed class ApproveDocumentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<ApproveDocumentCommand, string>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<string> Handle(ApproveDocumentCommand cmd, CancellationToken ct)
    {
        if (currentUser.RoleCode is not ("ADMIN_DOCUMENTAL" or "COORDINADOR_TERRITORIAL" or "LIDER_ENTORNOS_VIRTUALES"))
            throw new TerritorialAccessDeniedException(currentUser.RoleName, "Aprobación");

        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        var expediente = db.Expedientes.First(e => e.Id == doc.ExpedienteId);
        var territorial = db.Territorials.First(t => t.Id == expediente.TerritorialId);
        var program = db.AcademicPrograms.First(p => p.Id == expediente.ProgramId);
        var series = db.Series.First(s => s.Id == expediente.SeriesId);
        var subseries = db.Subseries.First(s => s.Id == doc.SubseriesId);
        var docType = db.DocumentTypes.First(dt => dt.Id == doc.DocumentTypeId);

        var nextMajor = doc.CurrentMajorVersion + 1;
        var ext = Path.GetExtension(doc.OfficialFilename);
        var promotedName = TrdNomenclature.Create(
            territorial.Code,
            program.SniesCode,
            series.Code,
            subseries.Code,
            docType.CodeAcronym,
            DateTime.UtcNow.Year,
            nextMajor,
            0,
            ext).OfficialFilename;

        doc.ApproveAndPromoteMajorVersion(promotedName);

        if (!string.IsNullOrWhiteSpace(cmd.ApprovalNote))
        {
            db.Add(new DocumentComment
            {
                Id = Guid.NewGuid(),
                DocumentRecordId = doc.Id,
                AuthorUserId = currentUser.UserId,
                AuthorRoleName = currentUser.RoleName,
                CommentType = CommentType.Aprobacion,
                Body = cmd.ApprovalNote.Trim(),
                CreatedAtUtc = DateTimeOffset.UtcNow
            });
        }

        await db.SaveChangesAsync(ct);

        var latestHash = db.DocumentVersions
            .Where(v => v.DocumentRecordId == doc.Id)
            .OrderByDescending(v => v.MajorVersion)
            .ThenByDescending(v => v.MinorVersion)
            .Select(v => v.Sha256Hash)
            .FirstOrDefault();

        await audit.AppendAsync(
            "APROBACION_OFICIAL_V1",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Aprobación oficial promovida a {doc.CurrentVersionTag} por {currentUser.FullName}.",
            latestHash,
            ct);

        return doc.OfficialFilename;
    }
}
