using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/tipos-documentales")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class TipoDocumentalController : ControllerBase
{
    [HttpGet("?subserieId={subserieId}")]
    [ProducesResponseType(typeof(PagedResult<TipoDocumentalDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<TipoDocumentalDto>>> GetBySubserie([FromQuery] Guid subserieId, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<TipoDocumentalDto>(new List<TipoDocumentalDto>(), 0, 1, 20));
    }

    [HttpPost]
    [ProducesResponseType(typeof(TipoDocumentalDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<TipoDocumentalDto>> Create([FromBody] UpsertTipoDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetBySubserie), new { subserieId = request.SubserieId }, new TipoDocumentalDto(Guid.NewGuid(), request.SubserieId, request.Nombre, request.Soporte, request.OrdenFoliado, request.EsObligatorio));
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(TipoDocumentalDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<TipoDocumentalDto>> Update(Guid id, [FromBody] UpsertTipoDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new TipoDocumentalDto(id, request.SubserieId, request.Nombre, request.Soporte, request.OrdenFoliado, request.EsObligatorio));
    }
}
