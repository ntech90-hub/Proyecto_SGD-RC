using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/asignaciones")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class AsignacionTrdController : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<AsignacionTrdDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<AsignacionTrdDto>>> GetMatriz(
        [FromQuery] Guid versionTrdId,
        [FromQuery] Guid? dependenciaId = null,
        CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<AsignacionTrdDto>(new List<AsignacionTrdDto>(), 0, 1, 20));
    }

    [HttpPost]
    [ProducesResponseType(typeof(AsignacionTrdDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<AsignacionTrdDto>> Create([FromBody] UpsertAsignacionTrdRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetMatriz), new { versionTrdId = request.VersionTrdId, dependenciaId = request.DependenciaId }, new AsignacionTrdDto(Guid.NewGuid(), request.VersionTrdId, request.DependenciaId, request.SerieId, request.SubserieId, request.RetencionArchivoGestionAnios, request.RetencionArchivoCentralAnios, request.DisposicionFinal, request.Procedimiento));
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(AsignacionTrdDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<AsignacionTrdDto>> Update(Guid id, [FromBody] UpsertAsignacionTrdRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new AsignacionTrdDto(id, request.VersionTrdId, request.DependenciaId, request.SerieId, request.SubserieId, request.RetencionArchivoGestionAnios, request.RetencionArchivoCentralAnios, request.DisposicionFinal, request.Procedimiento));
    }
}
