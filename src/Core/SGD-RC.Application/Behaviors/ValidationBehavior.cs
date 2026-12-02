using FluentValidation;
using Microsoft.Extensions.Logging;
using SGD_RC.Application.Abstractions.Messaging;
using SGD_RC.Domain.Abstractions;
using SGD_RC.Domain.Common;

namespace SGD_RC.Application.Behaviors;

public sealed class ValidationBehavior<TCommand, TResponse>(IEnumerable<IValidator<TCommand>> validators)
    where TCommand : ICommand<TResponse>
{
    public async Task<Result<TResponse>> Handle(
        TCommand command,
        Func<Task<Result<TResponse>>> next,
        CancellationToken cancellationToken)
    {
        if (!validators.Any()) return await next();

        var context = new ValidationContext<TCommand>(command);
        var failures = (await Task.WhenAll(validators.Select(v => v.ValidateAsync(context, cancellationToken))))
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .ToArray();

        if (failures.Length == 0) return await next();

        return Result.Failure<TResponse>(Error.Validation(
            failures[0].PropertyName,
            string.Join(" | ", failures.Select(f => f.ErrorMessage))));
    }
}