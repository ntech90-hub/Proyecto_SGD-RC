using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface IDocumentoElectronicoService
{
    Task<IReadOnlyList<DocumentoElectronicoDto>> GetByExpedienteAsync(Guid expedienteId, CancellationToken ct = default);
    Task<DocumentoElectronicoDto> RegisterAsync(RegisterDocumentoElectronicoRequest request, CancellationToken ct = default);
}

public sealed class DocumentoElectronicoService(HttpClient http) : BaseApiClient(http), IDocumentoElectronicoService
{
    private const string BaseUrl = "api/v1/archivo/documentos";

    public Task<IReadOnlyList<DocumentoElectronicoDto>> GetByExpedienteAsync(Guid expedienteId, CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<DocumentoElectronicoDto>>(() => Http.GetAsync($"{BaseUrl}?expedienteId={expedienteId}", ct), ct);

    public Task<DocumentoElectronicoDto> RegisterAsync(RegisterDocumentoElectronicoRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<DocumentoElectronicoDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);
}
