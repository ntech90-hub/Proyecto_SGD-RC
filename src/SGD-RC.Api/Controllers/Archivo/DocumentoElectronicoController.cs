using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Api.Controllers.Archivo;

[ApiController]
[Route("api/v1/archivo/documentos")]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status404NotFound)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status409Conflict)]
[ProducesResponseType(typeof(ErrorSchema), StatusCodes.Status500InternalServerError)]
public sealed class DocumentoElectronicoController : ControllerBase
{
    [HttpGet("?expedienteId={expedienteId}")]
    [ProducesResponseType(typeof(PagedResult<DocumentoElectronicoDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<DocumentoElectronicoDto>>> GetByExpediente([FromQuery] Guid expedienteId, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return Ok(new PagedResult<DocumentoElectronicoDto>(new List<DocumentoElectronicoDto>(), 0, 1, 20));
    }

    [HttpPost]
    [ProducesResponseType(typeof(DocumentoElectronicoDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<DocumentoElectronicoDto>> Register([FromBody] RegisterDocumentoElectronicoRequest request, CancellationToken ct = default)
    {
        // Conectar con SGD-RC.Application
        await Task.CompletedTask;
        return CreatedAtAction(nameof(GetByExpediente), new { expedienteId = request.ExpedienteId }, new DocumentoElectronicoDto(Guid.NewGuid(), request.ExpedienteId, request.TipoDocumentalId, request.NombreArchivo, request.RutaAlmacenamiento, request.HashSha256, request.TamanoBytes, request.NumeroFolio, DateTime.UtcNow));
    }
}
