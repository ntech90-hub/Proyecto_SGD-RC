using Microsoft.AspNetCore.Mvc;
using SGD_RC.Application.Documentos.Commands.CargarDocumentoInicial;
using SGD_RC.Domain.Common;
using SGD_RC.Shared.Constants;
using SGD_RC.Shared.Contracts.Documentos.Requests;
using SGD_RC.Shared.Contracts.Documentos.Responses;

namespace SGD_RC.Api.Endpoints;

public static class DocumentosEndpoints
{
    public static IEndpointRouteBuilder MapDocumentosEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup(ApiRoutes.DocumentosBase)
            .WithTags("Documentos TRD / Decreto 1330")
            .RequireAuthorization();

        group.MapPost("/", async (
            [FromForm] CargarDocumentoRequest request,
            IFormFile archivo,
            HttpContext httpContext,
            CargarDocumentoInicialCommandHandler handler,
            CancellationToken ct) =>
        {
            var usuario = httpContext.User.Identity?.Name ?? "usuario.sin.identificar";
            await using var stream = archivo.OpenReadStream();

            var command = new CargarDocumentoInicialCommand(
                request.ExpedienteId,
                request.TerritorialCodigo,
                request.Snies,
                request.CodigoTrd,
                request.CondicionDecreto1330,
                Path.GetExtension(archivo.FileName),
                stream,
                archivo.Length,
                request.Comentario,
                usuario);

            var result = await handler.Handle(command, ct);
            if (result.IsFailure) return MapError(result.Error);

            return Results.Created($"{ApiRoutes.DocumentosBase}/{result.Value}",
                new DocumentoCreadoResponse(result.Value, "v0.1"));
        })
        .DisableAntiforgery()
        .Produces<DocumentoCreadoResponse>(StatusCodes.Status201Created)
        .ProducesProblem(StatusCodes.Status400BadRequest);

        return app;
    }

    private static IResult MapError(Error error) => error.Type switch
    {
        ErrorType.Validation => Results.Problem(title: error.Code, detail: error.Description, statusCode: StatusCodes.Status400BadRequest),
        ErrorType.NotFound => Results.Problem(title: error.Code, detail: error.Description, statusCode: StatusCodes.Status404NotFound),
        ErrorType.Conflict => Results.Problem(title: error.Code, detail: error.Description, statusCode: StatusCodes.Status409Conflict),
        ErrorType.Forbidden => Results.Problem(title: error.Code, detail: error.Description, statusCode: StatusCodes.Status403Forbidden),
        _ => Results.Problem(title: error.Code, detail: error.Description, statusCode: StatusCodes.Status500InternalServerError)
    };
}