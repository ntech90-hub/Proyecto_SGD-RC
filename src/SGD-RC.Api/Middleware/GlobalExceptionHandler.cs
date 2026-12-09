using System.Diagnostics;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Sgdrc.Shared.Contracts.Errors;

namespace Sgdrc.Api.Middleware;

public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var traceId = Activity.Current?.Id ?? httpContext.TraceIdentifier;

        var (status, type, title, errorCode, detail, fieldErrors) = exception switch
        {
            ArgumentException or FormatException => (
                StatusCodes.Status400BadRequest,
                "https://tools.ietf.org/html/rfc9110#section-15.5.1",
                "Solicitud inválida",
                "TRD_BAD_REQUEST",
                exception.Message,
                (IReadOnlyList<ApiFieldError>?)null),

            KeyNotFoundException => (
                StatusCodes.Status404NotFound,
                "https://tools.ietf.org/html/rfc9110#section-15.5.5",
                "Recurso no encontrado",
                "TRD_NOT_FOUND",
                exception.Message,
                null),

            InvalidOperationException => (
                StatusCodes.Status409Conflict,
                "https://tools.ietf.org/html/rfc9110#section-15.5.10",
                "Conflicto de regla de negocio TRD",
                "TRD_BUSINESS_CONFLICT",
                exception.Message,
                null),

            _ => (
                StatusCodes.Status500InternalServerError,
                "https://tools.ietf.org/html/rfc9110#section-15.6.1",
                "Error interno del servidor",
                "TRD_INTERNAL_ERROR",
                "Ocurrió un error inesperado al procesar la solicitud.",
                null)
        };

        if (status >= StatusCodes.Status500InternalServerError)
        {
            logger.LogError(exception, "Error no controlado. TraceId: {TraceId}", traceId);
        }
        else
        {
            logger.LogWarning(exception, "Error controlado ({ErrorCode}). TraceId: {TraceId}", errorCode, traceId);
        }

        var schema = new ErrorSchema(
            Type: type,
            Title: title,
            Status: status,
            Detail: detail,
            ErrorCode: errorCode,
            TraceId: traceId,
            TimestampUtc: DateTime.UtcNow,
            Errors: fieldErrors);

        var problem = new ProblemDetails
        {
            Type = schema.Type,
            Title = schema.Title,
            Status = schema.Status,
            Detail = schema.Detail,
            Instance = httpContext.Request.Path
        };

        problem.Extensions["errorCode"] = schema.ErrorCode;
        problem.Extensions["traceId"] = schema.TraceId;
        problem.Extensions["timestampUtc"] = schema.TimestampUtc;
        if (schema.Errors is not null)
        {
            problem.Extensions["errors"] = schema.Errors;
        }

        httpContext.Response.StatusCode = status;
        await httpContext.Response.WriteAsJsonAsync(schema, cancellationToken);
        return true;
    }
}
