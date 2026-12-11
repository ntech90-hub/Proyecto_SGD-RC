using FluentValidation;
using MediatR;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Application.Behaviors;

public interface ITerritorialScopedRequest
{
    short TerritorialId { get; }
}

public interface IContractorWriteRequest;

public sealed class ValidationBehavior<TRequest, TResponse>(
    IEnumerable<IValidator<TRequest>> validators)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (!validators.Any())
            return await next(cancellationToken);

        var context = new ValidationContext<TRequest>(request);
        var failures = (await Task.WhenAll(validators.Select(v => v.ValidateAsync(context, cancellationToken))))
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .ToList();

        if (failures.Count > 0)
            throw new TrdValidationException(string.Join(" | ", failures.Select(f => f.ErrorMessage)));

        return await next(cancellationToken);
    }
}

public sealed class RbacTerritorialBehavior<TRequest, TResponse>(
    ICurrentUserContext currentUser,
    ISgdrcDbContext db)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (request is ITerritorialScopedRequest scoped &&
            !currentUser.HasNationalScope &&
            currentUser.TerritorialId != scoped.TerritorialId)
        {
            throw new TerritorialAccessDeniedException(currentUser.RoleName, scoped.TerritorialId.ToString());
        }

        if (request is IContractorWriteRequest && currentUser.IsContractor)
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var activeContract = db.ContractorAssignments
                .Where(c => c.UserId == currentUser.UserId && !c.IsRevoked)
                .OrderByDescending(c => c.EndDate)
                .FirstOrDefault();

            if (activeContract is null || !activeContract.IsCurrentlyValid(today))
            {
                var expiredDate = activeContract?.EndDate ?? today.AddDays(-1);
                throw new ContractorExpiredException(currentUser.Username, expiredDate);
            }
        }

        await Task.CompletedTask;
        return await next(cancellationToken);
    }
}
