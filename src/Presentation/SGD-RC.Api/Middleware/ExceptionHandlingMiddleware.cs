using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;

namespace Sgdrc.Api.Middleware;

public sealed class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Ocurrió una excepción no controlada.");
            await HandleExceptionAsync(context, exception);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var traceId = Activity.Current?.Id ?? context.TraceIdentifier;

        var (status, type, title, errorCode, detail) = exception switch
        {
            ArgumentException or FormatException => (
                StatusCodes.Status400BadRequest,
                "https://tools.ietf.org/html/rfc9110#section-15.5.1",
                "Solicitud inválida",
                "TRD_BAD_REQUEST",
                exception.Message),

            KeyNotFoundException => (
                StatusCodes.Status404NotFound,
                "https://tools.ietf.org/html/rfc9110#section-15.5.5",
                "Recurso no encontrado",
                "TRD_NOT_FOUND",
                exception.Message),

            InvalidOperationException => (
                StatusCodes.Status409Conflict,
                "https://tools.ietf.org/html/rfc9110#section-15.5.10",
                "Conflicto de regla de negocio TRD",
                "TRD_BUSINESS_CONFLICT",
                exception.Message),

            _ => (
                StatusCodes.Status500InternalServerError,
                "https://tools.ietf.org/html/rfc9110#section-15.6.1",
                "Error interno del servidor",
                "TRD_INTERNAL_ERROR",
                "Ocurrió un error inesperado al procesar la solicitud.")
        };

        var schema = new ErrorSchema(
            Type: type,
            Title: title,
            Status: status,
            Detail: detail,
            ErrorCode: errorCode,
            TraceId: traceId,
            TimestampUtc: DateTime.UtcNow);

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = status;

        return context.Response.WriteAsJsonAsync(schema);
    }
}
