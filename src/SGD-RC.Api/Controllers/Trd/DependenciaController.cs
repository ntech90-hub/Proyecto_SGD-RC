using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/dependencias")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class DependenciaController : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<DependenciaDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<DependenciaDto>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<DependenciaDto>(new List<DependenciaDto>(), 0, page, pageSize));
    }

    [HttpPost]
    [ProducesResponseType(typeof(DependenciaDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<DependenciaDto>> Create([FromBody] UpsertDependenciaRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetAll), new { page = 1, pageSize = 20 }, new DependenciaDto(Guid.NewGuid(), request.CodigoOficinaProductora, request.Nombre, request.Activa, request.DependenciaPadreId));
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(DependenciaDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<DependenciaDto>> Update(Guid id, [FromBody] UpsertDependenciaRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new DependenciaDto(id, request.CodigoOficinaProductora, request.Nombre, request.Activa, request.DependenciaPadreId));
    }
}
