using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Consulta de las 17 sedes y direcciones territoriales ESAP y sus procesos vinculados.
/// </summary>
[ApiController]
[Route("api/territories")]
[Produces("application/json")]
[Tags("Territoriales")]
public sealed class TerritoriesController(SgdrcDbContext db) : ControllerBase
{
    /// <summary>Lista las 17 direcciones territoriales ESAP con conteo real de expedientes y programas.</summary>
    [HttpGet]
    [HttpGet("/api/territorials")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var territorials = await db.TerritorialSet.AsNoTracking().OrderBy(t => t.Code).ToListAsync(ct);
        var expedientes = await db.ExpedienteSet.AsNoTracking().ToListAsync(ct);
        var programs = await db.AcademicProgramSet.AsNoTracking().ToListAsync(ct);

        var result = territorials.Select(t => new
        {
            t.Id,
            t.Code,
            t.ManualDependency,
            t.Name,
            t.HeadquartersCity,
            t.DepartmentNames,
            t.HexColor,
            t.IsCentral,
            t.IsActive,
            ActiveExpedientesCount = expedientes.Count(e => e.TerritorialId == t.Id),
            ProgramsCount = programs.Count(p => p.TerritorialId == t.Id)
        });

        return Ok(result);
    }

    /// <summary>Obtiene el detalle de una territorial por su código ('01'..'17') junto con sus expedientes.</summary>
    [HttpGet("{code}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetByCode(string code, CancellationToken ct)
    {
        var terr = await db.TerritorialSet.AsNoTracking().FirstOrDefaultAsync(t => t.Code == code, ct);
        if (terr is null) return NotFound();

        var expedientes = await db.ExpedienteSet.AsNoTracking()
            .Where(e => e.TerritorialId == terr.Id)
            .OrderByDescending(e => e.CreatedAtUtc)
            .ToListAsync(ct);

        var contractors = await db.ContractorAssignmentSet.AsNoTracking()
            .Where(c => c.TerritorialId == terr.Id && !c.IsRevoked)
            .ToListAsync(ct);

        return Ok(new
        {
            territorial = terr,
            expedientes,
            activeContractorsCount = contractors.Count
        });
    }
}
