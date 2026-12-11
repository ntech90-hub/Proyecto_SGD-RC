using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Api.Middleware;

public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        if (httpContext.RequestAborted.IsCancellationRequested)
        {
            logger.LogDebug(exception, "La solicitud fue cancelada por el cliente; se omite la respuesta de error.");
            return true;
        }

        var (status, title, code) = exception switch
        {
            DomainException dex => (dex.HttpStatusCode, dex.ErrorCode, dex.ErrorCode),
            FileNotFoundException => (StatusCodes.Status404NotFound, "FILE_NOT_FOUND", "FILE_NOT_FOUND"),
            _ => (StatusCodes.Status500InternalServerError, "INTERNAL_ERROR", "INTERNAL_ERROR")
        };

        if (status >= 500)
            logger.LogError(exception, "Error no controlado en SGDRC API");

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = exception.Message,
            Instance = httpContext.Request.Path
        };
        problem.Extensions["errorCode"] = code;

        httpContext.Response.StatusCode = status;
        await httpContext.Response.WriteAsJsonAsync(problem, cancellationToken);
        return true;
    }
}
