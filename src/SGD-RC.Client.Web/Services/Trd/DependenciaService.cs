using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface IDependenciaService
{
    Task<IReadOnlyList<DependenciaDto>> GetAllAsync(CancellationToken ct = default);
    Task<DependenciaDto> CreateAsync(UpsertDependenciaRequest request, CancellationToken ct = default);
    Task<DependenciaDto> UpdateAsync(Guid id, UpsertDependenciaRequest request, CancellationToken ct = default);
}

public sealed class DependenciaService(HttpClient http) : BaseApiClient(http), IDependenciaService
{
    private const string BaseUrl = "api/v1/trd/dependencias";

    public Task<IReadOnlyList<DependenciaDto>> GetAllAsync(CancellationToken ct = default) =>
        SendAndReadAsync<IReadOnlyList<DependenciaDto>>(() => Http.GetAsync(BaseUrl, ct), ct);

    public Task<DependenciaDto> CreateAsync(UpsertDependenciaRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<DependenciaDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task<DependenciaDto> UpdateAsync(Guid id, UpsertDependenciaRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<DependenciaDto>(() => Http.PutAsJsonAsync($"{BaseUrl}/{id}", request, ct), ct);
}
