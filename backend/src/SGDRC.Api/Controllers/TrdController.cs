using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Parametrización de Tabla de Retención Documental (Serie 10) y Factores de Calidad Decreto 1330.
/// </summary>
[ApiController]
[Route("api/trd")]
[Produces("application/json")]
[Tags("TRD Serie 10")]
public sealed class TrdController(
    SgdrcDbContext db,
    IAuditHashChain audit) : ControllerBase
{
    /// <summary>Obtiene el árbol completo de clasificación documental (Serie 10, Subseries y Tipos Documentales).</summary>
    [HttpGet("tree")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Tree(CancellationToken ct)
    {
        var series = await db.SeriesSet
            .Include(s => s.Subseries)
            .ThenInclude(sub => sub.DocumentTypes)
            .AsNoTracking()
            .ToListAsync(ct);

        return Ok(series);
    }

    /// <summary>Lista los 9 Factores de Calidad del Decreto 1330 de 2019 y su peso evaluativo.</summary>
    [HttpGet("factors")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Factors(CancellationToken ct) =>
        Ok(await db.QualityFactorSet.AsNoTracking().OrderBy(f => f.Id).ToListAsync(ct));

    /// <summary>Agrega una nueva subserie TRD bajo la Serie 10 institucional.</summary>
    [HttpPost("subseries")]
    [ProducesResponseType(typeof(Subseries), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateSubseries([FromBody] CreateSubseriesDto dto, CancellationToken ct)
    {
        var cleanCode = dto.Code.Trim();
        if (await db.SubseriesSet.AnyAsync(s => s.Code == cleanCode, ct))
        {
            return Conflict(new ProblemDetails
            {
                Status = StatusCodes.Status409Conflict,
                Title = "DUPLICATE_SUBSERIES",
                Detail = $"La subserie TRD '{cleanCode}' ya existe en el cuadro de clasificación."
            });
        }

        var maxId = (await db.SubseriesSet.Select(s => (short?)s.Id).MaxAsync(ct)) ?? 0;
        var nextId = (short)(maxId + 1);

        var subseries = new Subseries
        {
            Id = nextId,
            SeriesId = 1,
            Code = cleanCode,
            Name = dto.Name.Trim(),
            RetentionGestion = dto.RetentionGestion,
            RetentionCentral = dto.RetentionCentral,
            FinalDisposition = dto.Disposition.Trim(),
            AllowedExtensions = ".pdf,.docx,.xlsx",
            RequiresPdfaClose = true,
            IsActive = true
        };

        var maxTypeId = (await db.DocumentTypeSet.Select(dt => (short?)dt.Id).MaxAsync(ct)) ?? 0;
        var docType = new DocumentType
        {
            Id = (short)(maxTypeId + 1),
            SubseriesId = nextId,
            CodeAcronym = "01",
            Name = $"Documento soporte · {dto.Name.Trim()}",
            SacesProcedure = "Institucional",
            IsMandatory = true
        };

        db.SubseriesSet.Add(subseries);
        db.DocumentTypeSet.Add(docType);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "PARAMETRIZACION_TRD",
            "Subseries",
            subseries.Code,
            $"Subserie TRD '{subseries.Code} · {subseries.Name}' agregada al cuadro de clasificación.",
            null,
            ct);

        return Created($"/api/trd/subseries/{subseries.Id}", subseries);
    }
}
/// <summary>
/// Representa la entidad o concepto de CreateSubseriesDto utilizado por la aplicación.
/// </summary>
public sealed record CreateSubseriesDto(
    [param: Required] string Code,
    [param: Required, MinLength(4)] string Name,
    [param: Range(1, 50)] short RetentionGestion,
    [param: Range(1, 80)] short RetentionCentral,
    [param: Required] string Disposition);
