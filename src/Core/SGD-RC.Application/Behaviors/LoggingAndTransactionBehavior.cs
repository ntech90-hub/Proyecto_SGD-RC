using FluentValidation;
using Microsoft.Extensions.Logging;
using SGD_RC.Application.Abstractions.Messaging;
using SGD_RC.Domain.Abstractions;
using SGD_RC.Domain.Common;

namespace SGD_RC.Application.Behaviors;

public sealed class LoggingAndTransactionBehavior<TCommand, TResponse>(
    ILogger<LoggingAndTransactionBehavior<TCommand, TResponse>> logger,
    IUnitOfWork unitOfWork)
    where TCommand : ICommand<TResponse>
{
    public async Task<Result<TResponse>> Handle(
        TCommand command,
        Func<Task<Result<TResponse>>> next,
        CancellationToken cancellationToken)
    {
        var commandName = typeof(TCommand).Name;
        logger.LogInformation("Ejecutando comando {CommandName}", commandName);

        var result = await next();
        if (result.IsFailure)
        {
            logger.LogWarning("Comando {CommandName} falló: {ErrorCode} - {ErrorDesc}",
                commandName, result.Error.Code, result.Error.Description);
            return result;
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Comando {CommandName} completado y persistido", commandName);
        return result;
    }
}