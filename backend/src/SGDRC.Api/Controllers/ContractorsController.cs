using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Administración de contratos de prestación de servicios (CPS) y control de vigencia de acceso.
/// </summary>
[ApiController]
[Route("api/contractors")]
[Produces("application/json")]
[Tags("Contratistas CPS")]
public sealed class ContractorsController(
    SgdrcDbContext db,
    IAuditHashChain audit) : ControllerBase
{
    /// <summary>Lista todas las asignaciones de contratistas CPS con su estado de vigencia calculado.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ContractorDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> List([FromQuery] bool? onlyActive, CancellationToken ct)
    {
        var assignments = await db.ContractorAssignmentSet.AsNoTracking()
            .OrderByDescending(c => c.EndDate)
            .ToListAsync(ct);

        var users = await db.UserSet.AsNoTracking().ToDictionaryAsync(u => u.Id, ct);
        var territorials = await db.TerritorialSet.AsNoTracking().ToDictionaryAsync(t => t.Id, ct);
        var programs = await db.AcademicProgramSet.AsNoTracking().ToListAsync(ct);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var result = assignments.Select(c =>
        {
            users.TryGetValue(c.UserId, out var user);
            territorials.TryGetValue(c.TerritorialId, out var terr);
            var prog = programs.FirstOrDefault(p => p.SniesCode == c.ProgramSnies);
            var active = c.IsCurrentlyValid(today);

            return new ContractorDto(
                c.Id,
                user?.FullName ?? "Contratista ESAP",
                user?.Username ?? "contratista.esap",
                c.ContractNumber,
                prog?.Name ?? c.ObjectSummary,
                terr?.Name == "Sede Principal" ? "Sede Central" : terr?.Name ?? "Sede Central",
                c.StartDate.ToString("yyyy-MM-dd"),
                c.EndDate.ToString("yyyy-MM-dd"),
                active);
        });

        if (onlyActive == true)
            result = result.Where(r => r.Active);

        return Ok(result);
    }

    /// <summary>Registra una nueva asignación temporal de contratista CPS y su vigencia contractual.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ContractorDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Create([FromBody] CreateContractorDto dto, CancellationToken ct)
    {
        if (dto.EndDate < dto.StartDate)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "INVALID_CONTRACT_DATES",
                Detail = "La fecha de terminación del contrato CPS no puede ser anterior a la fecha de inicio."
            });
        }

        var cleanUser = dto.Username.Trim().ToLowerInvariant();
        var regionSearch = dto.Region.Replace("Sede Central", "Sede Principal", StringComparison.OrdinalIgnoreCase);
        var territorial = await db.TerritorialSet.AsNoTracking()
            .FirstOrDefaultAsync(t => t.Name.Contains(regionSearch), ct)
            ?? await db.TerritorialSet.AsNoTracking().FirstAsync(t => t.Id == 1, ct);

        var user = await db.UserSet.FirstOrDefaultAsync(u => u.Username == cleanUser, ct);
        if (user is null)
        {
            user = new User
            {
                Id = Guid.NewGuid(),
                ExternalAdId = $"ad-{cleanUser}",
                Username = cleanUser,
                FullName = dto.FullName.Trim(),
                Email = $"{cleanUser}@esap.edu.co",
                TerritorialId = territorial.Id,
                IsActive = true
            };
            db.UserSet.Add(user);
            db.UserRoleSet.Add(new UserRole
            {
                UserId = user.Id,
                RoleId = 4,
                TerritorialId = territorial.Id,
                AssignedAtUtc = DateTimeOffset.UtcNow
            });
        }

        var program = await db.AcademicProgramSet.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Name == dto.ProgramName || p.SniesCode == dto.ProgramName, ct);

        var assignment = new ContractorAssignment
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            ContractNumber = dto.ContractNumber.Trim(),
            ObjectSummary = $"Apoyo documental a {dto.ProgramName.Trim()}",
            TerritorialId = territorial.Id,
            ProgramSnies = program?.SniesCode,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            IsRevoked = false
        };

        db.ContractorAssignmentSet.Add(assignment);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "ASIGNACION_CPS",
            "ContractorAssignment",
            assignment.ContractNumber,
            $"Asignación CPS '{assignment.ContractNumber}' registrada para {user.FullName} ({dto.Region}).",
            null,
            ct);

        var active = assignment.IsCurrentlyValid(DateOnly.FromDateTime(DateTime.UtcNow));
        var result = new ContractorDto(
            assignment.Id,
            user.FullName,
            user.Username,
            assignment.ContractNumber,
            program?.Name ?? dto.ProgramName,
            dto.Region,
            assignment.StartDate.ToString("yyyy-MM-dd"),
            assignment.EndDate.ToString("yyyy-MM-dd"),
            active);

        return Created($"/api/contractors/{assignment.Id}", result);
    }
}
/// <summary>
/// Representa la entidad o concepto de CreateContractorDto utilizado por la aplicación.
/// </summary>
public sealed record CreateContractorDto(
    [param: Required, MinLength(4)] string FullName,
    [param: Required, MinLength(3)] string Username,
    [param: Required] string ContractNumber,
    [param: Required] string ProgramName,
    [param: Required] string Region,
    DateOnly StartDate,
    DateOnly EndDate);
/// <summary>
/// Representa la entidad o concepto de ContractorDto utilizado por la aplicación.
/// </summary>
public sealed record ContractorDto(
    Guid Id,
    string Name,
    string User,
    string Contract,
    string Program,
    string Region,
    string Start,
    string End,
    bool Active);
