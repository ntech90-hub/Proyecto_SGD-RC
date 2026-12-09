using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface ISerieDocumentalService
{
    Task<IReadOnlyList<SerieDocumentalDto>> GetAllAsync(CancellationToken ct = default);
    Task<SerieDocumentalDto> CreateAsync(UpsertSerieDocumentalRequest request, CancellationToken ct = default);
    Task<SerieDocumentalDto> UpdateAsync(Guid id, UpsertSerieDocumentalRequest request, CancellationToken ct = default);
}

public sealed class SerieDocumentalService(HttpClient http) : BaseApiClient(http), ISerieDocumentalService
{
    private const string BaseUrl = "api/v1/trd/series";

    public Task<IReadOnlyList<SerieDocumentalDto>> GetAllAsync(CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<SerieDocumentalDto>>(() => Http.GetAsync(BaseUrl, ct), ct);

    public Task<SerieDocumentalDto> CreateAsync(UpsertSerieDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<SerieDocumentalDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task<SerieDocumentalDto> UpdateAsync(Guid id, UpsertSerieDocumentalRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<SerieDocumentalDto>(() => Http.PutAsJsonAsync($"{BaseUrl}/{id}", request, ct), ct);
}
