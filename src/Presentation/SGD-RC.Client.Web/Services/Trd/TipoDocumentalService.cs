using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface ITipoDocumentalService
{
    Task<IReadOnlyList<TipoDocumentalDto>> GetBySubserieAsync(Guid subserieId, CancellationToken ct = default);
    Task<TipoDocumentalDto> CreateAsync(UpsertTipoDocumentalRequest request, CancellationToken ct = default);
    Task<TipoDocumentalDto> UpdateAsync(Guid id, UpsertTipoDocumentalRequest request, CancellationToken ct = default);
}

public sealed class TipoDocumentalService(HttpClient http) : BaseApiClient(http), ITipoDocumentalService
{
    private const string BaseUrl = "api/v1/trd/tipos-documentales";

    public Task<IReadOnlyList<TipoDocumentalDto>> GetBySubserieAsync(Guid subserieId, CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<TipoDocumentalDto>>(() => Http.GetAsync($"{BaseUrl}?subserieId={subserieId}", ct), ct);

    public Task<TipoDocumentalDto> CreateAsync(UpsertTipoDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<TipoDocumentalDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task<TipoDocumentalDto> UpdateAsync(Guid id, UpsertTipoDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<TipoDocumentalDto>(() => Http.PutAsJsonAsync($"{BaseUrl}/{id}", request, ct), ct);
}
