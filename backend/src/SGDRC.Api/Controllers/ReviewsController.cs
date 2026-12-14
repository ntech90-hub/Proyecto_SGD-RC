using System.ComponentModel.DataAnnotations;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Features.Documents;
using SGDRC.Application.Features.Reviews;
using SGDRC.Domain.Enums;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Bandeja de revisión documental, envío a aval, observaciones, devolución motivada y promoción oficial a versión v1.0.
/// </summary>
[ApiController]
[Route("api/reviews")]
[Produces("application/json")]
[Tags("Bandeja de Revisión y Avales")]
public sealed class ReviewsController(IMediator mediator, SgdrcDbContext db) : ControllerBase
{
    /// <summary>Lista los folios en revisión o decididos recientemente para la Bandeja de Revisión.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ReviewQueueItemDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ListQueue(CancellationToken ct)
    {
        var docs = await db.DocumentRecordSet
            .Include(d => d.Comments)
            .Where(d => d.Status == DocumentStatus.EnRevision
                     || d.Status == DocumentStatus.Aprobado
                     || d.Status == DocumentStatus.ConObservaciones)
            .OrderByDescending(d => d.UpdatedAtUtc)
            .AsNoTracking()
            .ToListAsync(ct);

        var expedientes = await db.ExpedienteSet.AsNoTracking().ToDictionaryAsync(e => e.Id, ct);
        var programs = await db.AcademicProgramSet.AsNoTracking().ToDictionaryAsync(p => p.Id, ct);
        var territorials = await db.TerritorialSet.AsNoTracking().ToDictionaryAsync(t => t.Id, ct);
        var users = await db.UserSet.AsNoTracking().ToDictionaryAsync(u => u.Id, ct);

        var items = docs.Select(d =>
        {
            expedientes.TryGetValue(d.ExpedienteId, out var exp);
            AcademicProgramRef? progInfo = exp is not null && programs.TryGetValue(exp.ProgramId, out var p)
                ? new AcademicProgramRef(p.Name)
                : null;
            string regionName = exp is not null && territorials.TryGetValue(exp.TerritorialId, out var t)
                ? (t.Name == "Sede Principal" ? "Sede Central" : t.Name)
                : "Sede Central";
            users.TryGetValue(d.CreatedByUserId, out var author);

            var statusLabel = d.Status switch
            {
                DocumentStatus.Aprobado => "Aprobado",
                DocumentStatus.ConObservaciones => "Devuelto",
                _ => "Pendiente"
            };

            var comments = d.Comments
                .OrderByDescending(c => c.CreatedAtUtc)
                .Select(c =>
                {
                    users.TryGetValue(c.AuthorUserId, out var cAuthor);
                    return new ReviewCommentItemDto(
                        c.Body,
                        c.CreatedAtUtc.ToString("yyyy-MM-dd HH:mm"),
                        cAuthor?.FullName ?? "Revisor ESAP",
                        c.AuthorRoleName);
                })
                .ToList();

            return new ReviewQueueItemDto(
                d.Id,
                d.Title,
                progInfo?.Name ?? "Programa Académico ESAP",
                author?.FullName ?? "Docente ESAP",
                d.UpdatedAtUtc.ToString("yyyy-MM-dd HH:mm"),
                d.Status == DocumentStatus.Aprobado ? "Archivo Central" : "Aval técnico",
                d.FolioNumber == 1 ? "Alta" : "Media",
                regionName,
                d.CurrentVersionTag,
                24,
                d.OfficialFilename,
                statusLabel,
                comments);
        });

        return Ok(items);
    }

    /// <summary>Envía el documento desde elaboración o devolución hacia la Bandeja de Revisión.</summary>
    [HttpPost("{documentId:guid}/submit")]
    [HttpPost("/api/documents/{documentId:guid}/submit-review")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Submit(Guid documentId, CancellationToken ct)
    {
        await mediator.Send(new SubmitForReviewCommand(documentId), ct);
        return NoContent();
    }

    /// <summary>Agrega un comentario de revisión sin emitir decisión definitiva de aprobación o devolución.</summary>
    [HttpPost("{documentId:guid}/comments")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<IActionResult> AddComment(
        Guid documentId,
        [FromBody] CreateCommentDto dto,
        CancellationToken ct)
    {
        var result = await mediator.Send(new AddDocumentCommentCommand(documentId, dto.Body), ct);
        return Created($"/api/reviews/{documentId}/comments/{result.CommentId}", result);
    }

    /// <summary>Devuelve un documento en revisión al responsable exigiendo una observación mínima de 15 caracteres.</summary>
    [HttpPost("{documentId:guid}/return")]
    [HttpPost("/api/documents/{documentId:guid}/return")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ReturnWithObservations(
        Guid documentId,
        [FromBody] ReturnDocumentDto body,
        CancellationToken ct)
    {
        await mediator.Send(new ReturnDocumentCommand(documentId, body.Observation), ct);
        return NoContent();
    }

    /// <summary>Emite aval definitivo y promueve automáticamente el documento a versión mayor oficial (v1.0).</summary>
    [HttpPost("{documentId:guid}/approve")]
    [HttpPost("/api/documents/{documentId:guid}/approve")]
    [ProducesResponseType(typeof(ApproveResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> Approve(
        Guid documentId,
        [FromBody] ApproveDocumentDto? body,
        CancellationToken ct)
    {
        var promotedName = await mediator.Send(new ApproveDocumentCommand(documentId, body?.ApprovalNote), ct);
        return Ok(new ApproveResponseDto(documentId, promotedName));
    }

    private sealed record AcademicProgramRef(string Name);
}
/// <summary>
/// Representa la entidad o concepto de ReturnDocumentDto utilizado por la aplicación.
/// </summary>
public sealed record ReturnDocumentDto([param: Required, MinLength(15)] string Observation);
/// <summary>
/// Representa la entidad o concepto de ApproveDocumentDto utilizado por la aplicación.
/// </summary>
public sealed record ApproveDocumentDto(string? ApprovalNote);
/// <summary>
/// Representa la entidad o concepto de ApproveResponseDto utilizado por la aplicación.
/// </summary>
public sealed record ApproveResponseDto(Guid DocumentId, string OfficialFilename);
/// <summary>
/// Representa la entidad o concepto de ReviewCommentItemDto utilizado por la aplicación.
/// </summary>
public sealed record ReviewCommentItemDto(string Text, string Time, string Author, string Role);
/// <summary>
/// Representa la entidad o concepto de ReviewQueueItemDto utilizado por la aplicación.
/// </summary>
public sealed record ReviewQueueItemDto(
    Guid DocumentId,
    string Title,
    string Program,
    string Author,
    string Sent,
    string Step,
    string Priority,
    string Region,
    string Version,
    int Pages,
    string Filename,
    string Status,
    IReadOnlyList<ReviewCommentItemDto> Comments);
