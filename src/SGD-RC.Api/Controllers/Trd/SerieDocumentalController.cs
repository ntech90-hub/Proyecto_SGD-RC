using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Trd;

[ApiController]
[Route("api/v1/trd/series")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class SerieDocumentalController : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<SerieDocumentalDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<SerieDocumentalDto>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<SerieDocumentalDto>(new List<SerieDocumentalDto>(), 0, page, pageSize));
    }

    [HttpPost]
    [ProducesResponseType(typeof(SerieDocumentalDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<SerieDocumentalDto>> Create([FromBody] UpsertSerieDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetAll), new { page = 1, pageSize = 20 }, new SerieDocumentalDto(Guid.NewGuid(), request.Codigo, request.Nombre, request.Descripcion));
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(SerieDocumentalDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SerieDocumentalDto>> Update(Guid id, [FromBody] UpsertSerieDocumentalRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new SerieDocumentalDto(id, request.Codigo, request.Nombre, request.Descripcion));
    }
}
