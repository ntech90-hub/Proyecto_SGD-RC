using FluentValidation;
using MediatR;
using SGDRC.Application.Abstractions;
using SGDRC.Application.Behaviors;
using SGDRC.Domain.Entities;
using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;
using SGDRC.Domain.ValueObjects;

namespace SGDRC.Application.Features.Documents;
/// <summary>
/// Representa la entidad o concepto de UploadDocumentCommand utilizado por la aplicación.
/// </summary>
public sealed record UploadDocumentCommand(
    Guid ExpedienteId,
    short SubseriesId,
    short DocumentTypeId,
    short? FactorId,
    string Title,
    string OriginalFilename,
    string MimeType,
    Stream FileStream,
    long DeclaredLengthBytes,
    bool IsDraft = true) : IRequest<UploadDocumentResponse>, IContractorWriteRequest;
/// <summary>
/// Representa la entidad o concepto de UploadDocumentResponse utilizado por la aplicación.
/// </summary>
public sealed record UploadDocumentResponse(
    Guid DocumentId,
    string OfficialFilename,
    string VersionTag,
    string Sha256Hash,
    int FolioNumber);
/// <summary>
/// Representa la entidad o concepto de UploadDocumentValidator utilizado por la aplicación.
/// </summary>
public sealed class UploadDocumentValidator : AbstractValidator<UploadDocumentCommand>
{
    /// <summary>
    /// Ejecuta la operación asociada con UploadDocumentValidator.
    /// </summary>
    public UploadDocumentValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(240);
        RuleFor(x => x.OriginalFilename).NotEmpty().MaximumLength(255);
        RuleFor(x => x.DeclaredLengthBytes)
            .GreaterThan(0).WithMessage("El archivo no puede estar vacío.")
            .LessThanOrEqualTo(262_144_000).WithMessage("El archivo excede el límite institucional de 250 MB.");
    }
}
/// <summary>
/// Representa la entidad o concepto de UploadDocumentHandler utilizado por la aplicación.
/// </summary>
public sealed class UploadDocumentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    INetworkShareStorage storage,
    IAuditHashChain audit)
    : IRequestHandler<UploadDocumentCommand, UploadDocumentResponse>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<UploadDocumentResponse> Handle(UploadDocumentCommand cmd, CancellationToken ct)
    {
        var expediente = db.Expedientes.FirstOrDefault(e => e.Id == cmd.ExpedienteId)
            ?? throw new TrdValidationException("Expediente no encontrado.");

        if (!currentUser.HasNationalScope && currentUser.TerritorialId != expediente.TerritorialId)
            throw new TerritorialAccessDeniedException(currentUser.RoleName, expediente.TerritorialId.ToString());

        var subseries = db.Subseries.FirstOrDefault(s => s.Id == cmd.SubseriesId)
            ?? throw new TrdValidationException("Subserie TRD inválida.");

        var docType = db.DocumentTypes.FirstOrDefault(t => t.Id == cmd.DocumentTypeId && t.SubseriesId == subseries.Id)
            ?? throw new TrdValidationException("Tipo documental TRD no corresponde a la subserie seleccionada.");

        var ext = Path.GetExtension(cmd.OriginalFilename);
        if (!subseries.IsExtensionAllowed(ext))
            throw new TrdValidationException($"Extensión '{ext}' no permitida por la TRD {subseries.Code}. Permitidas: {subseries.AllowedExtensions}");

        var program = db.AcademicPrograms.First(p => p.Id == expediente.ProgramId);
        var territorial = db.Territorials.First(t => t.Id == expediente.TerritorialId);
        var series = db.Series.First(s => s.Id == expediente.SeriesId);

        var maxFolio = db.DocumentRecords
            .Where(d => d.ExpedienteId == expediente.Id)
            .Select(d => (int?)d.FolioNumber)
            .Max() ?? 0;
        var nextFolio = maxFolio + 1;

        var major = cmd.IsDraft ? 0 : 1;
        var minor = cmd.IsDraft ? 1 : 0;
        var nomenclature = TrdNomenclature.Create(
            territorial.Code,
            program.SniesCode,
            series.Code,
            subseries.Code,
            docType.CodeAcronym,
            DateTime.UtcNow.Year,
            major,
            minor,
            ext);

        var stored = await storage.SaveStreamAtomicallyAsync(
            cmd.FileStream,
            expediente.RelativeFolderPath,
            nomenclature.OfficialFilename,
            ct);

        var record = new DocumentRecord
        {
            Id = Guid.NewGuid(),
            ExpedienteId = expediente.Id,
            SubseriesId = subseries.Id,
            DocumentTypeId = docType.Id,
            FactorId = cmd.FactorId,
            FolioNumber = nextFolio,
            OfficialFilename = nomenclature.OfficialFilename,
            OriginalFilename = cmd.OriginalFilename,
            Title = cmd.Title.Trim(),
            CreatedByUserId = currentUser.UserId,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };
        record.SetInitialVersion(major, minor, cmd.IsDraft ? DocumentStatus.EnElaboracion : DocumentStatus.Aprobado);

        var version = new DocumentVersion
        {
            Id = Guid.NewGuid(),
            DocumentRecordId = record.Id,
            MajorVersion = major,
            MinorVersion = minor,
            VersionTag = record.CurrentVersionTag,
            RelativeUncPath = stored.RelativeUncPath,
            FileExtension = ext.ToLowerInvariant(),
            MimeType = cmd.MimeType,
            FileSizeBytes = stored.FileSizeBytes,
            Sha256Hash = stored.Sha256Hash,
            IsPdfaCompliant = string.Equals(ext, ".pdf", StringComparison.OrdinalIgnoreCase),
            UploadedByUserId = currentUser.UserId,
            UploadedAtUtc = DateTimeOffset.UtcNow
        };

        db.Add(record);
        db.Add(version);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "CARGA_DOCUMENTAL_TRD",
            "DocumentRecord",
            record.OfficialFilename,
            $"Carga atómica en '{expediente.Code}' con folio #{nextFolio} y versión {record.CurrentVersionTag}.",
            stored.Sha256Hash,
            ct);

        return new UploadDocumentResponse(record.Id, record.OfficialFilename, record.CurrentVersionTag, stored.Sha256Hash, nextFolio);
    }
}
/// <summary>
/// Representa la entidad o concepto de CheckOutDocumentCommand utilizado por la aplicación.
/// </summary>
public sealed record CheckOutDocumentCommand(Guid DocumentId) : IRequest<DateTimeOffset>, IContractorWriteRequest;
/// <summary>
/// Representa la entidad o concepto de CheckOutDocumentHandler utilizado por la aplicación.
/// </summary>
public sealed class CheckOutDocumentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<CheckOutDocumentCommand, DateTimeOffset>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<DateTimeOffset> Handle(CheckOutDocumentCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        doc.CheckOut(currentUser.UserId, currentUser.FullName);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "CHECKOUT_BLOQUEO",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Bloqueo Check-out de 24h activado por {currentUser.FullName}.",
            null,
            ct);

        return doc.LockExpiresAtUtc!.Value;
    }
}
/// <summary>
/// Representa la entidad o concepto de CheckInDocumentCommand utilizado por la aplicación.
/// </summary>
public sealed record CheckInDocumentCommand(Guid DocumentId) : IRequest<Unit>;
/// <summary>
/// Representa la entidad o concepto de CheckInDocumentHandler utilizado por la aplicación.
/// </summary>
public sealed class CheckInDocumentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<CheckInDocumentCommand, Unit>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<Unit> Handle(CheckInDocumentCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        var isAdminOverride = currentUser.RoleCode is "ADMIN_DOCUMENTAL" or "ADMIN_TI";
        doc.CheckIn(currentUser.UserId, isAdminOverride);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "CHECKIN_LIBERACION",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Liberación Check-in ejecutada por {currentUser.FullName}.",
            null,
            ct);

        return Unit.Value;
    }
}
/// <summary>
/// Representa la entidad o concepto de CreateDocumentVersionCommand utilizado por la aplicación.
/// </summary>
public sealed record CreateDocumentVersionCommand(
    Guid DocumentId,
    string? ChangeSummary) : IRequest<DocumentVersionResponse>, IContractorWriteRequest;
/// <summary>
/// Representa la entidad o concepto de DocumentVersionResponse utilizado por la aplicación.
/// </summary>
public sealed record DocumentVersionResponse(
    Guid VersionId,
    string VersionTag,
    string OfficialFilename,
    string Sha256Hash);
/// <summary>
/// Representa la entidad o concepto de CreateDocumentVersionHandler utilizado por la aplicación.
/// </summary>
public sealed class CreateDocumentVersionHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<CreateDocumentVersionCommand, DocumentVersionResponse>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<DocumentVersionResponse> Handle(CreateDocumentVersionCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        if (doc.Status is DocumentStatus.Aprobado or DocumentStatus.Archivado)
            throw new TrdValidationException("No es posible crear un borrador sobre un documento ya aprobado o archivado.");

        var expediente = db.Expedientes.First(e => e.Id == doc.ExpedienteId);
        var territorial = db.Territorials.First(t => t.Id == expediente.TerritorialId);
        var program = db.AcademicPrograms.First(p => p.Id == expediente.ProgramId);
        var series = db.Series.First(s => s.Id == expediente.SeriesId);
        var subseries = db.Subseries.First(s => s.Id == doc.SubseriesId);
        var docType = db.DocumentTypes.First(dt => dt.Id == doc.DocumentTypeId);

        var latestVersion = db.DocumentVersions
            .Where(v => v.DocumentRecordId == doc.Id)
            .OrderByDescending(v => v.MajorVersion)
            .ThenByDescending(v => v.MinorVersion)
            .FirstOrDefault();

        var nextMinor = doc.CurrentMinorVersion + 1;
        var ext = Path.GetExtension(doc.OfficialFilename);
        if (string.IsNullOrWhiteSpace(ext)) ext = ".pdf";

        var updatedName = TrdNomenclature.Create(
            territorial.Code,
            program.SniesCode,
            series.Code,
            subseries.Code,
            docType.CodeAcronym,
            DateTime.UtcNow.Year,
            doc.CurrentMajorVersion,
            nextMinor,
            ext).OfficialFilename;

        doc.IncrementMinorVersion(updatedName);

        var versionHash = Convert.ToHexString(
            System.Security.Cryptography.SHA256.HashData(
                System.Text.Encoding.UTF8.GetBytes($"{doc.Id}|{doc.CurrentVersionTag}|{updatedName}|{DateTimeOffset.UtcNow:O}")))
            .ToLowerInvariant();

        var version = new DocumentVersion
        {
            Id = Guid.NewGuid(),
            DocumentRecordId = doc.Id,
            MajorVersion = doc.CurrentMajorVersion,
            MinorVersion = doc.CurrentMinorVersion,
            VersionTag = doc.CurrentVersionTag,
            RelativeUncPath = latestVersion?.RelativeUncPath ?? $"{expediente.RelativeFolderPath}/{updatedName}",
            FileExtension = ext.ToLowerInvariant(),
            MimeType = latestVersion?.MimeType ?? "application/pdf",
            FileSizeBytes = latestVersion?.FileSizeBytes ?? 1_024_000,
            Sha256Hash = versionHash,
            IsPdfaCompliant = string.Equals(ext, ".pdf", StringComparison.OrdinalIgnoreCase),
            ReviewObservation = string.IsNullOrWhiteSpace(cmd.ChangeSummary)
                ? $"Nueva versión borrador generada a partir de versión anterior"
                : cmd.ChangeSummary.Trim(),
            UploadedByUserId = currentUser.UserId,
            UploadedAtUtc = DateTimeOffset.UtcNow
        };

        db.Add(version);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "NUEVA_VERSION",
            "DocumentRecord",
            updatedName,
            $"Versión borrador {doc.CurrentVersionTag} creada para '{doc.Title}'.",
            versionHash,
            ct);

        return new DocumentVersionResponse(version.Id, doc.CurrentVersionTag, updatedName, versionHash);
    }
}
/// <summary>
/// Representa la entidad o concepto de AddDocumentCommentCommand utilizado por la aplicación.
/// </summary>
public sealed record AddDocumentCommentCommand(
    Guid DocumentId,
    string Body,
    CommentType CommentType = CommentType.Observacion) : IRequest<DocumentCommentResponse>;
/// <summary>
/// Representa la entidad o concepto de DocumentCommentResponse utilizado por la aplicación.
/// </summary>
public sealed record DocumentCommentResponse(
    Guid CommentId,
    string AuthorRoleName,
    string Body,
    DateTimeOffset CreatedAtUtc);
/// <summary>
/// Representa la entidad o concepto de AddDocumentCommentValidator utilizado por la aplicación.
/// </summary>
public sealed class AddDocumentCommentValidator : AbstractValidator<AddDocumentCommentCommand>
{
    /// <summary>
    /// Ejecuta la operación asociada con AddDocumentCommentValidator.
    /// </summary>
    public AddDocumentCommentValidator()
    {
        RuleFor(x => x.Body).NotEmpty().MinimumLength(3).MaximumLength(1500);
    }
}
/// <summary>
/// Representa la entidad o concepto de AddDocumentCommentHandler utilizado por la aplicación.
/// </summary>
public sealed class AddDocumentCommentHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<AddDocumentCommentCommand, DocumentCommentResponse>
{
    /// <summary>
    /// Ejecuta la operación asociada con Handle.
    /// </summary>
    public async Task<DocumentCommentResponse> Handle(AddDocumentCommentCommand cmd, CancellationToken ct)
    {
        var doc = db.DocumentRecords.FirstOrDefault(d => d.Id == cmd.DocumentId)
            ?? throw new TrdValidationException("Documento no encontrado.");

        var comment = new DocumentComment
        {
            Id = Guid.NewGuid(),
            DocumentRecordId = doc.Id,
            AuthorUserId = currentUser.UserId,
            AuthorRoleName = currentUser.RoleName,
            CommentType = cmd.CommentType,
            Body = cmd.Body.Trim(),
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        db.Add(comment);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "COMENTARIO_VERSIONADO",
            "DocumentRecord",
            doc.OfficialFilename,
            $"Observación registrada en {doc.CurrentVersionTag} por {currentUser.FullName}.",
            null,
            ct);

        return new DocumentCommentResponse(comment.Id, comment.AuthorRoleName, comment.Body, comment.CreatedAtUtc);
    }
}
