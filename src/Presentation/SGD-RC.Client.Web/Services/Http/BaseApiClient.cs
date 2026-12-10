using System.Net.Http.Json;
using System.Text.Json;
using Sgdrc.Shared.Contracts.Errors;

namespace Sgdrc.Client.Web.Services.Http;

public abstract class BaseApiClient(HttpClient httpClient)
{
    protected readonly HttpClient Http = httpClient;

    protected async Task<T> SendAndReadAsync<T>(
        Func<Task<HttpResponseMessage>> action,
        CancellationToken ct = default)
    {
        using var response = await action();

        if (response.IsSuccessStatusCode)
        {
            var data = await response.Content.ReadFromJsonAsync<T>(cancellationToken: ct);
            return data ?? throw new ApiClientException(new ErrorSchema(
                Type: "about:blank",
                Title: "Respuesta vacía",
                Status: (int)response.StatusCode,
                Detail: "El servidor no devolvió contenido esperado.",
                ErrorCode: "CLIENT_EMPTY_BODY",
                TraceId: string.Empty,
                TimestampUtc: DateTime.UtcNow));
        }

        throw await BuildExceptionAsync(response, ct);
    }

    protected async Task SendAsync(
        Func<Task<HttpResponseMessage>> action,
        CancellationToken ct = default)
    {
        using var response = await action();
        if (!response.IsSuccessStatusCode)
        {
            throw await BuildExceptionAsync(response, ct);
        }
    }

    private static async Task<ApiClientException> BuildExceptionAsync(
        HttpResponseMessage response,
        CancellationToken ct)
    {
        ErrorSchema? schema = null;
        try
        {
            schema = await response.Content.ReadFromJsonAsync<ErrorSchema>(cancellationToken: ct);
        }
        catch (JsonException)
        {
            // Si el endpoint no devolvió ErrorSchema JSON, construimos uno estándar
        }

        schema ??= new ErrorSchema(
            Type: "about:blank",
            Title: response.ReasonPhrase ?? "Error HTTP",
            Status: (int)response.StatusCode,
            Detail: $"La petición falló con código HTTP {(int)response.StatusCode}.",
            ErrorCode: $"HTTP_{(int)response.StatusCode}",
            TraceId: response.Headers.TryGetValues("traceparent", out var values)
                ? values.FirstOrDefault() ?? string.Empty
                : string.Empty,
            TimestampUtc: DateTime.UtcNow);

        return new ApiClientException(schema);
    }
}
