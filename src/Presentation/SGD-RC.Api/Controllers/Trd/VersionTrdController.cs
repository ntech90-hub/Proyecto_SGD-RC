using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/versiones")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class VersionTrdController : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<VersionTrdDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<VersionTrdDto>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<VersionTrdDto>(new List<VersionTrdDto>(), 0, page, pageSize));
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(VersionTrdDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<VersionTrdDto>> GetById(Guid id, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new VersionTrdDto(id, "COD", "Acto", DateOnly.FromDateTime(DateTime.UtcNow), true));
    }

    [HttpPost]
    [ProducesResponseType(typeof(VersionTrdDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<VersionTrdDto>> Create([FromBody] CreateVersionTrdRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetById), new { id = Guid.NewGuid() }, new VersionTrdDto(Guid.NewGuid(), request.CodigoVersion, request.ActoAdministrativo, request.FechaAprobacion, request.Vigente));
    }

    [HttpPatch("{id}/activar")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Activate(Guid id, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return NoContent();
    }
}
