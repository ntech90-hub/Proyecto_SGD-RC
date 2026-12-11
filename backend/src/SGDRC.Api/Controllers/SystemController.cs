using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using SGDRC.Domain.Enums;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Salud operativa, información de motor de base de datos e indicadores consolidados del tablero ejecutivo.
/// </summary>
[ApiController]
[Route("api/system")]
[Produces("application/json")]
[Tags("Sistema y Tablero Ejecutivo")]
public sealed class SystemController(
    SgdrcDbContext db,
    IOptions<DatabaseOptions> dbOptions) : ControllerBase
{
    /// <summary>Verifica la salud de la API y la conectividad del motor de base de datos.</summary>
    [HttpGet("health")]
    [HttpGet("/api/health")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Health(CancellationToken ct)
    {
        var provider = dbOptions.Value.ResolveProvider().ToString();
        var canConnect = await db.Database.CanConnectAsync(ct);
        return Ok(new
        {
            status = "OK",
            provider,
            database = canConnect ? $"{provider} Connected" : $"{provider} Offline",
            service = "SGDRC-ESAP .NET 10"
        });
    }

    /// <summary>Consulta el motor de base de datos configurado y los 5 proveedores compatibles.</summary>
    [HttpGet("database-info")]
    [HttpGet("/api/database/info")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult DatabaseInfo() =>
        Ok(new
        {
            configuredProvider = dbOptions.Value.Provider,
            resolvedProvider = dbOptions.Value.ResolveProvider().ToString(),
            efProviderName = db.Database.ProviderName,
            autoCreateAndSeed = dbOptions.Value.AutoCreateAndSeed,
            supportedProviders = Enum.GetNames<DatabaseProvider>()
        });

    /// <summary>Retorna KPIs consolidados, avance territorial y actividad reciente para el Tablero Ejecutivo.</summary>
    [HttpGet("dashboard")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Dashboard([FromQuery] string? region, CancellationToken ct)
    {
        var expedientes = await db.ExpedienteSet.AsNoTracking().ToListAsync(ct);
        var docs = await db.DocumentRecordSet.AsNoTracking().ToListAsync(ct);
        var programs = await db.AcademicProgramSet.AsNoTracking().ToListAsync(ct);
        var territorials = await db.TerritorialSet.AsNoTracking().ToListAsync(ct);
        var factors = await db.QualityFactorSet.AsNoTracking().OrderBy(f => f.Id).ToListAsync(ct);
        var audits = await db.AuditLogEntrySet.AsNoTracking().OrderByDescending(a => a.SequenceId).Take(10).ToListAsync(ct);

        var filteredPrograms = string.IsNullOrWhiteSpace(region) || region == "Todas las territoriales"
            ? programs
            : programs.Where(p =>
            {
                var terr = territorials.FirstOrDefault(t => t.Id == p.TerritorialId);
                return terr is not null && terr.Name.Contains(region.Replace("Sede Central", "Sede Principal"), StringComparison.OrdinalIgnoreCase);
            }).ToList();

        var activeCasesCount = expedientes.Count(e => e.Status != ExpedienteStatus.CerradoFUID);
        var docsInReview = docs.Count(d => d.Status == DocumentStatus.EnRevision);
        var avgProgress = filteredPrograms.Count > 0
            ? (int)Math.Round(filteredPrograms.Average(p => p.ProgressPct))
            : 0;

        return Ok(new
        {
            region = region ?? "Todas las territoriales",
            activeExpedientesCount = activeCasesCount,
            totalProgramsCount = filteredPrograms.Count,
            docsInReviewCount = docsInReview,
            averageProgressPct = avgProgress,
            factors,
            recentAudits = audits
        });
    }
}
