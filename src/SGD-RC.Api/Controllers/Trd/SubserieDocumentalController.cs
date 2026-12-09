using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/subseries")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class SubserieDocumentalController : ControllerBase
{
    [HttpGet("?serieId={serieId}")]
    [ProducesResponseType(typeof(PagedResult<SubserieDocumentalDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<SubserieDocumentalDto>>> GetBySerie([FromQuery] Guid serieId, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<SubserieDocumentalDto>(new List<SubserieDocumentalDto>(), 0, 1, 20));
    }

    [HttpPost]
    [ProducesResponseType(typeof(SubserieDocumentalDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<SubserieDocumentalDto>> Create([FromBody] UpsertSubserieDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetBySerie), new { serieId = request.SerieId }, new SubserieDocumentalDto(Guid.NewGuid(), request.SerieId, request.Codigo, request.Nombre));
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(SubserieDocumentalDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SubserieDocumentalDto>> Update(Guid id, [FromBody] UpsertSubserieDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new SubserieDocumentalDto(id, request.SerieId, request.Codigo, request.Nombre));
    }
}
