using System.Net.Http.Json;
using Sgdrc.Client.Web.Services.Http;
using Sgdrc.Shared.Contracts.Trd;

namespace Sgdrc.Client.Web.Services.Trd;

public interface IExpedienteService
{
    Task<PagedResult<ExpedienteDto>> GetPagedAsync(int page = 1, int pageSize = 20, CancellationToken ct = default);
    Task<ExpedienteDto> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<ExpedienteDto> CreateAsync(CreateExpedienteRequest request, CancellationToken ct = default);
    Task CloseAsync(Guid id, DateOnly fechaCierre, CancellationToken ct = default);
}

public sealed class ExpedienteService(HttpClient http) : BaseApiClient(http), IExpedienteService
{
    private const string BaseUrl = "api/v1/archivo/expedientes";

    public Task<PagedResult<ExpedienteDto>> GetPagedAsync(int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        SendAndReadAsync<PagedResult<ExpedienteDto>>(() => Http.GetAsync($"{BaseUrl}?page={page}&pageSize={pageSize}", ct), ct);

    public Task<ExpedienteDto> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        SendAndReadAsync<ExpedienteDto>(() => Http.GetAsync($"{BaseUrl}/{id}", ct), ct);

    public Task<ExpedienteDto> CreateAsync(CreateExpedienteRequest request, CancellationToken ct = default) =>
        SendAndReadAsync<ExpedienteDto>(() => Http.PostAsJsonAsync(BaseUrl, request, ct), ct);

    public Task CloseAsync(Guid id, DateOnly fechaCierre, CancellationToken ct = default) =>
        SendAsync(() => Http.PostAsJsonAsync($"{BaseUrl}/{id}/cerrar", new { FechaCierre = fechaCierre }, ct), ct);
}
