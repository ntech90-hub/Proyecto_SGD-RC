using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Consulta de la bitácora inmutable Append-Only y verificación criptográfica de la cadena SHA-256.
/// </summary>
[ApiController]
[Route("api/audit")]
[Produces("application/json")]
[Tags("Auditoría SHA-256")]
public sealed class AuditController(
    SgdrcDbContext db,
    IAuditHashChain audit) : ControllerBase
{
    /// <summary>Consulta los eventos de auditoría filtrables y verifica la integridad de la cadena SHA-256.</summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> List(
        [FromQuery] string? action,
        [FromQuery] string? date,
        [FromQuery] string? q,
        CancellationToken ct)
    {
        var integrity = await audit.VerifyChainAsync(ct);
        var logs = await db.AuditLogEntrySet.AsNoTracking()
            .OrderByDescending(e => e.SequenceId)
            .Take(200)
            .ToListAsync(ct);

        var filtered = logs.Where(e =>
        {
            if (!string.IsNullOrWhiteSpace(action) && action != "Todas" &&
                !e.ActionCode.Contains(action, StringComparison.OrdinalIgnoreCase))
                return false;
            if (!string.IsNullOrWhiteSpace(date) &&
                !e.TimestampUtc.UtcDateTime.ToString("yyyy-MM-dd").StartsWith(date, StringComparison.OrdinalIgnoreCase))
                return false;
            if (!string.IsNullOrWhiteSpace(q))
            {
                var term = q.Trim();
                if (!e.ActionCode.Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !e.ActorUsername.Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !e.DetailSummary.Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !e.EntryHash.Contains(term, StringComparison.OrdinalIgnoreCase))
                    return false;
            }
            return true;
        });

        return Ok(new
        {
            integrity.TotalEntries,
            integrity.BrokenSequenceId,
            integrity.IsIntact,
            entries = filtered
        });
    }

    /// <summary>Ejecuta una verificación criptográfica bajo demanda de toda la bitácora Append-Only.</summary>
    [HttpPost("verify")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> VerifyChain(CancellationToken ct)
    {
        var result = await audit.VerifyChainAsync(ct);
        return Ok(new
        {
            result.TotalEntries,
            result.BrokenSequenceId,
            result.IsIntact,
            verifiedAtUtc = DateTimeOffset.UtcNow
        });
    }
}
