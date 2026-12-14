using System.ComponentModel.DataAnnotations;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Features.Expedientes;
using SGDRC.Domain.Enums;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Administración de expedientes digitales Serie 10, apertura, reporte y cierre normativo FUID (Ley 594 de 2000 / Acuerdo AGN 042).
/// </summary>
[ApiController]
[Route("api/expedientes")]
[Produces("application/json")]
[Tags("Expedientes y FUID")]
public sealed class ExpedientesController(IMediator mediator, SgdrcDbContext db) : ControllerBase
{
    /// <summary>Lista todos los expedientes digitales con avance calculado y métricas de aprobación.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ExpedienteSummaryDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var expedientes = await db.ExpedienteSet.AsNoTracking().OrderByDescending(e => e.CreatedAtUtc).ToListAsync(ct);
        var programs = await db.AcademicProgramSet.AsNoTracking().ToDictionaryAsync(p => p.Id, ct);
        var territorials = await db.TerritorialSet.AsNoTracking().ToDictionaryAsync(t => t.Id, ct);
        var docs = await db.DocumentRecordSet.AsNoTracking().ToListAsync(ct);

        var result = expedientes.Select(e =>
        {
            programs.TryGetValue(e.ProgramId, out var prog);
            territorials.TryGetValue(e.TerritorialId, out var terr);
            var expDocs = docs.Where(d => d.ExpedienteId == e.Id).ToList();
            var approvedCount = expDocs.Count(d => d.Status is DocumentStatus.Aprobado or DocumentStatus.Archivado);
            var pendingCount = Math.Max(0, 9 - approvedCount);
            var progress = e.Status == ExpedienteStatus.CerradoFUID
                ? 100
                : Math.Max(12, (int)Math.Round(approvedCount / 9.0 * 100));

            return new ExpedienteSummaryDto(
                e.Id,
                e.Code,
                prog?.SniesCode ?? "00000",
                prog?.Name ?? "Programa Institucional",
                terr?.Name == "Sede Principal" ? "Sede Central" : terr?.Name ?? "Sede Central",
                prog?.Modality ?? "Presencial",
                e.ProcessType,
                MapStatus(e.Status),
                e.CurrentStage,
                progress,
                approvedCount,
                pendingCount,
                e.CreatedAtUtc.ToString("yyyy-MM-dd"),
                e.SacesRadicado);
        });

        return Ok(result);
    }

    /// <summary>Abre un nuevo expediente digital de Registro Calificado bajo Serie TRD 10.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(OpenExpedienteResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Open([FromBody] OpenExpedienteDto dto, CancellationToken ct)
    {
        var regionSearch = dto.Region.Replace("Sede Central", "Sede Principal", StringComparison.OrdinalIgnoreCase);
        var territorial = await db.TerritorialSet.AsNoTracking()
            .FirstOrDefaultAsync(t => t.Name.Contains(regionSearch), ct)
            ?? await db.TerritorialSet.AsNoTracking().FirstAsync(t => t.Id == 1, ct);

        var created = await mediator.Send(new OpenExpedienteCommand(dto.SniesCode, dto.ProcessType, territorial.Id), ct);
        return Created($"/api/expedientes/{created.ExpedienteId}", created);
    }

    /// <summary>Descarga el reporte FUID preliminar o definitivo en formato CSV (Acuerdo AGN 042).</summary>
    [HttpGet("{expedienteId:guid}/fuid-report")]
    [Produces("text/csv")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    public async Task<IActionResult> DownloadPreliminaryFuid(Guid expedienteId, CancellationToken ct)
    {
        var (code, bytes) = await mediator.Send(new GeneratePreliminaryFuidQuery(expedienteId), ct);
        return File(bytes, "text/csv; charset=utf-8", $"FUID_{code}.csv");
    }

    /// <summary>Ejecuta el cierre definitivo del expediente verificando 100% de folios aprobados y descarga el FUID en CSV.</summary>
    [HttpPost("{expedienteId:guid}/close-fuid")]
    [Produces("text/csv")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CloseAndExportFuid(Guid expedienteId, CancellationToken ct)
    {
        var csvBytes = await mediator.Send(new CloseExpedienteWithFuidCommand(expedienteId), ct);
        return File(csvBytes, "text/csv; charset=utf-8", $"FUID_{expedienteId:N}.csv");
    }

    private static string MapStatus(ExpedienteStatus status) => status switch
    {
        ExpedienteStatus.EnRevision => "En revisión",
        ExpedienteStatus.PorRadicar or ExpedienteStatus.RadicadoSACES => "Por radicar",
        ExpedienteStatus.CerradoFUID => "Cerrado FUID",
        _ => "En elaboración"
    };
}
/// <summary>
/// Representa la entidad o concepto de OpenExpedienteDto utilizado por la aplicación.
/// </summary>
public sealed record OpenExpedienteDto(
    [param: Required] string SniesCode,
    [param: Required] string ProcessType,
    [param: Required] string Region);
/// <summary>
/// Representa la entidad o concepto de ExpedienteSummaryDto utilizado por la aplicación.
/// </summary>
public sealed record ExpedienteSummaryDto(
    Guid Id,
    string Code,
    string Snies,
    string ProgramName,
    string Region,
    string Mode,
    string ProcessType,
    string Status,
    short Stage,
    int Progress,
    int ApprovedCount,
    int PendingCount,
    string UpdatedLabel,
    string? SacesRadicado);
