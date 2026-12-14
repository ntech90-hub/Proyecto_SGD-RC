using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Catálogo institucional SNIES de programas académicos ESAP y creación de nuevos registros.
/// </summary>
[ApiController]
[Route("api/programs")]
[Produces("application/json")]
[Tags("Catálogo SNIES")]
public sealed class ProgramsController(
    SgdrcDbContext db,
    IAuditHashChain audit) : ControllerBase
{
    /// <summary>Lista los programas académicos SNIES filtrables por modalidad, nivel y búsqueda.</summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> List(
        [FromQuery] string? mode,
        [FromQuery] string? level,
        [FromQuery] string? q,
        CancellationToken ct)
    {
        var programs = await db.AcademicProgramSet.AsNoTracking().OrderBy(p => p.SniesCode).ToListAsync(ct);
        var territorials = await db.TerritorialSet.AsNoTracking().ToDictionaryAsync(t => t.Id, ct);

        var filtered = programs.Where(p =>
        {
            if (!string.IsNullOrWhiteSpace(mode) && mode != "Todas" && !string.Equals(p.Modality, mode, StringComparison.OrdinalIgnoreCase))
                return false;
            if (!string.IsNullOrWhiteSpace(level) && level != "Todos" && !string.Equals(p.EducationLevel, level, StringComparison.OrdinalIgnoreCase))
                return false;
            if (!string.IsNullOrWhiteSpace(q))
            {
                var term = q.Trim();
                var terrName = territorials.TryGetValue(p.TerritorialId, out var t) ? t.Name : string.Empty;
                if (!p.SniesCode.Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !(p.RcResolution ?? string.Empty).Contains(term, StringComparison.OrdinalIgnoreCase) &&
                    !terrName.Contains(term, StringComparison.OrdinalIgnoreCase))
                    return false;
            }
            return true;
        }).Select(p =>
        {
            territorials.TryGetValue(p.TerritorialId, out var terr);
            return new ProgramDto(
                p.Id,
                p.SniesCode,
                p.Name,
                p.EducationLevel,
                p.Modality,
                terr?.Name == "Sede Principal" ? "Sede Central" : terr?.Name ?? "Sede Central",
                p.ProgressPct,
                p.RcResolution == "En trámite" ? "Desarrollando documento" : "Vigente",
                p.RcResolution ?? "En trámite",
                p.RcExpirationDate.HasValue ? p.RcExpirationDate.Value.ToString("yyyy-MM-dd") : "Hoy",
                p.Credits,
                p.DurationSemesters,
                string.IsNullOrWhiteSpace(p.TitleAwarded) ? p.Name : p.TitleAwarded,
                p.City,
                p.AdmissionPeriod,
                p.HighQualityStatus,
                p.RcExpirationDate.HasValue ? p.RcExpirationDate.Value.Year.ToString() : "2027-1",
                p.CreatedYear,
                p.KnowledgeArea);
        });

        return Ok(filtered);
    }

    /// <summary>Registra un nuevo programa académico en el catálogo SNIES institucional.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ProgramDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateProgramDto dto, CancellationToken ct)
    {
        var cleanSnies = dto.SniesCode.Trim();
        if (await db.AcademicProgramSet.AnyAsync(p => p.SniesCode == cleanSnies, ct))
        {
            return Conflict(new ProblemDetails
            {
                Status = StatusCodes.Status409Conflict,
                Title = "DUPLICATE_SNIES",
                Detail = $"Ya existe un programa académico registrado con el código SNIES {cleanSnies}."
            });
        }

        var regionSearch = dto.Region.Replace("Sede Central", "Sede Principal", StringComparison.OrdinalIgnoreCase);
        var territorial = await db.TerritorialSet.AsNoTracking()
            .FirstOrDefaultAsync(t => t.Name.Contains(regionSearch), ct)
            ?? await db.TerritorialSet.AsNoTracking().FirstAsync(t => t.Id == 1, ct);

        var program = new AcademicProgram
        {
            Id = Guid.NewGuid(),
            SniesCode = cleanSnies,
            Name = dto.Name.Trim(),
            EducationLevel = dto.Level.Trim(),
            Modality = dto.Mode.Trim(),
            TerritorialId = territorial.Id,
            RcResolution = dto.Resolution.Trim(),
            HighQualityStatus = "Aún no acreditable",
            ProgressPct = 35,
            Credits = dto.Credits,
            DurationSemesters = dto.Level == "Pregrado" ? 10 : dto.Level == "Maestría" ? 4 : 2,
            TitleAwarded = dto.Name.Trim(),
            City = territorial.HeadquartersCity,
            AdmissionPeriod = "Semestral",
            CreatedYear = DateTime.UtcNow.Year.ToString(),
            KnowledgeArea = "Economía, administración, contaduría y afines"
        };

        db.AcademicProgramSet.Add(program);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "CREACION_PROGRAMA",
            "AcademicProgram",
            program.SniesCode,
            $"Programa '{program.Name}' registrado con código SNIES {program.SniesCode}.",
            null,
            ct);

        var result = new ProgramDto(
            program.Id,
            program.SniesCode,
            program.Name,
            program.EducationLevel,
            program.Modality,
            dto.Region,
            program.ProgressPct,
            "Desarrollando documento",
            program.RcResolution ?? "En trámite",
            "Hoy",
            program.Credits,
            program.DurationSemesters,
            program.TitleAwarded,
            program.City,
            program.AdmissionPeriod,
            program.HighQualityStatus,
            "2027-1",
            program.CreatedYear,
            program.KnowledgeArea);

        return Created($"/api/programs/{program.SniesCode}", result);
    }
}
/// <summary>
/// Representa la entidad o concepto de CreateProgramDto utilizado por la aplicación.
/// </summary>
public sealed record CreateProgramDto(
    [param: Required, MinLength(4)] string SniesCode,
    [param: Required, MinLength(5)] string Name,
    [param: Required] string Level,
    [param: Required] string Mode,
    [param: Required] string Region,
    [param: Required] string Resolution,
    [param: Range(1, 300)] int Credits);
/// <summary>
/// Representa la entidad o concepto de ProgramDto utilizado por la aplicación.
/// </summary>
public sealed record ProgramDto(
    Guid Id,
    string Snies,
    string Name,
    string Level,
    string Mode,
    string Region,
    int Progress,
    string Status,
    string Resolution,
    string ResolutionDate,
    int Credits,
    int Duration,
    string Title,
    string City,
    string Admission,
    string Accredited,
    string NextEvaluation,
    string Created,
    string Area);
