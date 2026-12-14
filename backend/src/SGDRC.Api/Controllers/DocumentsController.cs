using System.ComponentModel.DataAnnotations;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Application.Features.Documents;
using SGDRC.Domain.Enums;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Gestión del ciclo de vida documental bajo TRD Serie 10 (ingesta atómica, versiones v0.x, Check-out/Check-in, comentarios y descarga).
/// </summary>
[ApiController]
[Route("api/documents")]
[Produces("application/json")]
[Tags("Documentos TRD")]
public sealed class DocumentsController(
    IMediator mediator,
    SgdrcDbContext db,
    INetworkShareStorage storage) : ControllerBase
{
    /// <summary>Lista todos los documentos del repositorio o los de un expediente específico.</summary>
    [HttpGet]
    [HttpGet("expediente/{expedienteId:guid}")]
    [ProducesResponseType(typeof(IEnumerable<DocumentRecordDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(Guid? expedienteId, CancellationToken ct)
    {
        var query = db.DocumentRecordSet
            .Include(d => d.Versions)
            .Include(d => d.Comments)
            .AsNoTracking();

        if (expedienteId.HasValue)
            query = query.Where(d => d.ExpedienteId == expedienteId.Value);

        var docs = await query.OrderBy(d => d.FolioNumber).ToListAsync(ct);
        var expedientes = await db.ExpedienteSet.AsNoTracking().ToDictionaryAsync(e => e.Id, ct);
        var subseries = await db.SubseriesSet.AsNoTracking().ToDictionaryAsync(s => s.Id, ct);
        var docTypes = await db.DocumentTypeSet.AsNoTracking().ToDictionaryAsync(dt => dt.Id, ct);
        var factors = await db.QualityFactorSet.AsNoTracking().ToDictionaryAsync(f => f.Id, ct);
        var users = await db.UserSet.AsNoTracking().ToDictionaryAsync(u => u.Id, ct);

        var result = docs.Select(d =>
        {
            expedientes.TryGetValue(d.ExpedienteId, out var exp);
            subseries.TryGetValue(d.SubseriesId, out var sub);
            docTypes.TryGetValue(d.DocumentTypeId, out var dt);
            QualityFactorRef? factorInfo = d.FactorId.HasValue && factors.TryGetValue(d.FactorId.Value, out var f)
                ? new QualityFactorRef(f.Code, f.Name)
                : null;
            users.TryGetValue(d.CreatedByUserId, out var owner);
            string? lockerName = d.LockedByUserId.HasValue && users.TryGetValue(d.LockedByUserId.Value, out var locker)
                ? locker.FullName
                : null;

            var orderedVersions = d.Versions
                .OrderByDescending(v => v.MajorVersion)
                .ThenByDescending(v => v.MinorVersion)
                .Select(v =>
                {
                    users.TryGetValue(v.UploadedByUserId, out var uploader);
                    return new DocumentVersionItemDto(
                        v.Id,
                        v.VersionTag,
                        v.UploadedAtUtc.ToString("yyyy-MM-dd HH:mm"),
                        uploader?.FullName ?? "Usuario ESAP",
                        MapDocStatus(d.Status),
                        v.ReviewObservation ?? "Versión registrada bajo custodia SHA-256",
                        v.Sha256Hash,
                        FormatSize(v.FileSizeBytes));
                })
                .ToList();

            var orderedComments = d.Comments
                .OrderByDescending(c => c.CreatedAtUtc)
                .Select(c =>
                {
                    users.TryGetValue(c.AuthorUserId, out var author);
                    return new DocumentCommentDto(
                        c.Id,
                        d.Id,
                        d.CurrentVersionTag,
                        author?.FullName ?? "Usuario ESAP",
                        c.AuthorRoleName,
                        c.CreatedAtUtc.ToString("yyyy-MM-dd HH:mm"),
                        c.Body);
                })
                .ToList();

            var latestVer = orderedVersions.FirstOrDefault();
            return new DocumentRecordDto(
                d.Id,
                exp?.Code ?? string.Empty,
                d.ExpedienteId,
                d.FolioNumber,
                d.Title,
                d.OfficialFilename,
                factorInfo is not null ? $"{factorInfo.Code}. {factorInfo.Name}" : $"{sub?.Code ?? "10.01"} · {dt?.Name ?? "Documento"}",
                sub?.Code ?? "10.01",
                dt?.CodeAcronym ?? "01",
                d.CurrentVersionTag,
                owner?.FullName ?? "Usuario ESAP",
                d.UpdatedAtUtc.ToString("yyyy-MM-dd HH:mm"),
                MapDocStatus(d.Status),
                d.LockedByUserId.HasValue && d.LockExpiresAtUtc > DateTimeOffset.UtcNow,
                lockerName,
                latestVer?.Sha256 ?? new string('0', 64),
                latestVer?.SizeLabel ?? "1.2 MB",
                orderedVersions,
                orderedComments);
        });

        return Ok(result);
    }

    /// <summary>Carga de forma atómica un archivo documental (hasta 250 MB) generando nomenclatura TRD oficial y hash SHA-256.</summary>
    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(262_144_000)]
    [ProducesResponseType(typeof(UploadDocumentResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Upload(
        [FromForm] Guid expedienteId,
        [FromForm] short subseriesId,
        [FromForm] short documentTypeId,
        [FromForm] short? factorId,
        [FromForm] string title,
        [FromForm] bool isDraft,
        IFormFile file,
        CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        var response = await mediator.Send(new UploadDocumentCommand(
            expedienteId,
            subseriesId,
            documentTypeId,
            factorId,
            title,
            file.FileName,
            file.ContentType,
            stream,
            file.Length,
            isDraft), ct);

        return CreatedAtAction(nameof(DownloadVersion), new { documentId = response.DocumentId }, response);
    }

    /// <summary>Crea una nueva versión borrador (v0.x+1) sobre un documento existente.</summary>
    [HttpPost("{documentId:guid}/versions")]
    [ProducesResponseType(typeof(DocumentVersionResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateVersion(
        Guid documentId,
        [FromBody] CreateVersionDto? dto,
        CancellationToken ct)
    {
        var result = await mediator.Send(new CreateDocumentVersionCommand(documentId, dto?.ChangeSummary), ct);
        return Created($"/api/documents/{documentId}/versions/{result.VersionId}", result);
    }

    /// <summary>Registra una observación o comentario vinculado al documento y su versión actual.</summary>
    [HttpPost("{documentId:guid}/comments")]
    [ProducesResponseType(typeof(DocumentCommentResponse), StatusCodes.Status201Created)]
    public async Task<IActionResult> AddComment(
        Guid documentId,
        [FromBody] CreateCommentDto dto,
        CancellationToken ct)
    {
        var result = await mediator.Send(new AddDocumentCommentCommand(documentId, dto.Body), ct);
        return Created($"/api/documents/{documentId}/comments/{result.CommentId}", result);
    }

    /// <summary>Activa el bloqueo exclusivo (Check-out por 24 horas) sobre un documento para edición controlada.</summary>
    [HttpPost("{documentId:guid}/checkout")]
    [ProducesResponseType(typeof(CheckOutResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CheckOut(Guid documentId, CancellationToken ct)
    {
        var expiresAt = await mediator.Send(new CheckOutDocumentCommand(documentId), ct);
        return Ok(new CheckOutResponseDto(documentId, expiresAt));
    }

    /// <summary>Libera el bloqueo exclusivo (Check-in) del documento para habilitar su envío a revisión.</summary>
    [HttpPost("{documentId:guid}/checkin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CheckIn(Guid documentId, CancellationToken ct)
    {
        await mediator.Send(new CheckInDocumentCommand(documentId), ct);
        return NoContent();
    }

    /// <summary>Descarga el binario correspondiente a la última versión registrada del documento con soporte de Range requests.</summary>
    [HttpGet("{documentId:guid}/download")]
    [ProducesResponseType(typeof(FileStreamResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DownloadVersion(Guid documentId, CancellationToken ct)
    {
        var version = await db.DocumentVersionSet
            .Where(v => v.DocumentRecordId == documentId)
            .OrderByDescending(v => v.MajorVersion)
            .ThenByDescending(v => v.MinorVersion)
            .FirstOrDefaultAsync(ct);

        if (version is null) return NotFound();

        var doc = await db.DocumentRecordSet.AsNoTracking().FirstAsync(d => d.Id == documentId, ct);
        var stream = await storage.OpenReadAsync(version.RelativeUncPath, ct);
        return File(stream, version.MimeType, doc.OfficialFilename, enableRangeProcessing: true);
    }

    private static string MapDocStatus(DocumentStatus status) => status switch
    {
        DocumentStatus.EnRevision => "En revisión",
        DocumentStatus.ConObservaciones => "Devuelto",
        DocumentStatus.Aprobado => "Aprobado",
        DocumentStatus.Archivado => "Archivado",
        _ => "Borrador"
    };

    private static string FormatSize(long bytes) =>
        bytes >= 1024 * 1024
            ? $"{bytes / (1024.0 * 1024.0):F1} MB"
            : $"{Math.Max(1, bytes / 1024)} KB";

    private sealed record QualityFactorRef(string Code, string Name);
}
/// <summary>
/// Representa la entidad o concepto de CreateVersionDto utilizado por la aplicación.
/// </summary>
public sealed record CreateVersionDto(string? ChangeSummary);
/// <summary>
/// Representa la entidad o concepto de CreateCommentDto utilizado por la aplicación.
/// </summary>
public sealed record CreateCommentDto([param: Required, MinLength(3)] string Body);
/// <summary>
/// Representa la entidad o concepto de CheckOutResponseDto utilizado por la aplicación.
/// </summary>
public sealed record CheckOutResponseDto(Guid DocumentId, DateTimeOffset LockExpiresAtUtc);
/// <summary>
/// Representa la entidad o concepto de DocumentVersionItemDto utilizado por la aplicación.
/// </summary>
public sealed record DocumentVersionItemDto(
    Guid Id,
    string Version,
    string Date,
    string Author,
    string Status,
    string Changes,
    string Sha256,
    string SizeLabel);
/// <summary>
/// Representa la entidad o concepto de DocumentCommentDto utilizado por la aplicación.
/// </summary>
public sealed record DocumentCommentDto(
    Guid Id,
    Guid DocumentId,
    string Version,
    string Author,
    string Role,
    string Time,
    string Text);
/// <summary>
/// Representa la entidad o concepto de DocumentRecordDto utilizado por la aplicación.
/// </summary>
public sealed record DocumentRecordDto(
    Guid Id,
    string ExpedienteCode,
    Guid ExpedienteId,
    int FolioNumber,
    string Name,
    string OfficialFilename,
    string Condition,
    string SubseriesCode,
    string DocTypeCode,
    string Version,
    string Owner,
    string Date,
    string Status,
    bool Locked,
    string? LockedBy,
    string Sha256,
    string SizeLabel,
    IReadOnlyList<DocumentVersionItemDto> Versions,
    IReadOnlyList<DocumentCommentDto> Comments);
