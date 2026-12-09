using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface IAsignacionTrdService
{
    Task<IReadOnlyList<AsignacionTrdDto>> GetMatrizAsync(Guid versionTrdId, Guid? dependenciaId = null, CancellationToken ct = default);
    Task<AsignacionTrdDto> CreateAsync(UpsertAsignacionTrdRequest request, CancellationToken ct = default);
    Task<AsignacionTrdDto> UpdateAsync(Guid id, UpsertAsignacionTrdRequest request, CancellationToken ct = default);
}

public sealed class AsignacionTrdService(HttpClient http) : BaseApiClient(http), IAsignacionTrdService
{
    private const string BaseUrl = "api/v1/trd/asignaciones";

    public Task<IReadOnlyList<AsignacionTrdDto>> GetMatrizAsync(
        Guid versionTrdId,
        Guid? dependenciaId = null,
        CancellationToken ct = default)
    {
        var query = dependenciaId.HasValue
            ? $"{BaseUrl}?versionTrdId={versionTrdId}&dependenciaId={dependenciaId.Value}"
            : $"{BaseUrl}?versionTrdId={versionTrdId}";

        return SendAndReadAsync<IReadOnlyList<AsignacionTrdDto>>(() => Http.GetAsync(query, ct), ct);
    }

    public Task<AsignacionTrdDto> CreateAsync(UpsertAsignacionTrdRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<AsignacionTrdDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task<AsignacionTrdDto> UpdateAsync(Guid id, UpsertAsignacionTrdRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<AsignacionTrdDto>(() => Http.PutAsJsonAsync($"{BaseUrl}/{id}", request, ct), ct);
}
