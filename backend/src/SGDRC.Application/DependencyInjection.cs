using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using SGDRC.Application.Behaviors;

namespace SGDRC.Application;
/// <summary>
/// Representa la entidad o concepto de DependencyInjection utilizado por la aplicación.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Ejecuta la operación asociada con AddApplication.
    /// </summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;
        services.AddValidatorsFromAssembly(assembly);
        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(assembly);
            cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
            cfg.AddOpenBehavior(typeof(RbacTerritorialBehavior<,>));
        });
        return services;
    }
}
