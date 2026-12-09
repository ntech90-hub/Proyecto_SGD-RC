using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface ISubserieDocumentalService
{
    Task<IReadOnlyList<SubserieDocumentalDto>> GetBySerieAsync(Guid serieId, CancellationToken ct = default);
    Task<SubserieDocumentalDto> CreateAsync(UpsertSubserieDocumentalRequest request, CancellationToken ct = default);
    Task<SubserieDocumentalDto> UpdateAsync(Guid id, UpsertSubserieDocumentalRequest request, CancellationToken ct = default);
}

public sealed class SubserieDocumentalService(HttpClient http) : BaseApiClient(http), ISubserieDocumentalService
{
    private const string BaseUrl = "api/v1/trd/subseries";

    public Task<IReadOnlyList<SubserieDocumentalDto>> GetBySerieAsync(Guid serieId, CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<SubserieDocumentalDto>>(() => Http.GetAsync($"{BaseUrl}?serieId={serieId}", ct), ct);

    public Task<SubserieDocumentalDto> CreateAsync(UpsertSubserieDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<SubserieDocumentalDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task<SubserieDocumentalDto> UpdateAsync(Guid id, UpsertSubserieDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<SubserieDocumentalDto>(() => Http.PutAsJsonAsync($"{BaseUrl}/{id}", request, ct), ct);
}
