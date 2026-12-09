using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface IVersionTrdService
{
    Task<IReadOnlyList<VersionTrdDto>> GetAllAsync(CancellationToken ct = default);
    Task<VersionTrdDto> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<VersionTrdDto> CreateAsync(CreateVersionTrdRequest request, CancellationToken ct = default);
    Task ActivateAsync(Guid id, CancellationToken ct = default);
}

public sealed class VersionTrdService(HttpClient http) : BaseApiClient(http), IVersionTrdService
{
    private const string BaseUrl = "api/v1/trd/versiones";

    public Task<IReadOnlyList<VersionTrdDto>> GetAllAsync(CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<VersionTrdDto>>(() => Http.GetAsync(BaseUrl, ct), ct);

    public Task<VersionTrdDto> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        SendAndReadAsync<VersionTrdDto>(() => Http.GetAsync($"{BaseUrl}/{id}", ct), ct);

    public Task<VersionTrdDto> CreateAsync(CreateVersionTrdRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<VersionTrdDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task ActivateAsync(Guid id, CancellationToken ct = default) =>
        SendAsync(() => Http.PatchAsync($"{BaseUrl}/{id}/activar", null, ct), ct);
}
