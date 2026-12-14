using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SGDRC.Application.Abstractions;
using SGDRC.Infrastructure.Auditing;
using SGDRC.Infrastructure.Persistence;
using SGDRC.Infrastructure.Services;
using SGDRC.Infrastructure.Storage;

namespace SGDRC.Infrastructure;
/// <summary>
/// Representa la entidad o concepto de DependencyInjection utilizado por la aplicación.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Ejecuta la operación asociada con AddInfrastructure.
    /// </summary>
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<NetworkStorageOptions>(configuration.GetSection(NetworkStorageOptions.SectionName));
        services.Configure<DatabaseOptions>(configuration.GetSection(DatabaseOptions.SectionName));

        var dbOptions = configuration.GetSection(DatabaseOptions.SectionName).Get<DatabaseOptions>() ?? new DatabaseOptions();
        var provider = dbOptions.ResolveProvider();

        var connectionString = ResolveConnectionString(configuration, provider);

        services.AddDbContext<SgdrcDbContext>(options =>
        {
            switch (provider)
            {
                case DatabaseProvider.PostgreSql:
                    options.UseNpgsql(connectionString, npgsql =>
                        npgsql.MigrationsHistoryTable("__ef_migrations_history", "sec"));
                    break;

                case DatabaseProvider.MySql:
                    options.UseMySQL(connectionString);
                    break;

                case DatabaseProvider.SqlServer:
                    options.UseSqlServer(connectionString, sql =>
                        sql.MigrationsHistoryTable("__ef_migrations_history", "sec"));
                    break;

                case DatabaseProvider.Sqlite:
                    options.UseSqlite(connectionString);
                    break;

                case DatabaseProvider.InMemory:
                    options.UseInMemoryDatabase(string.IsNullOrWhiteSpace(connectionString) ? "sgdrc_esap_memory" : connectionString);
                    break;

                default:
                    throw new InvalidOperationException($"Proveedor no soportado: {provider}");
            }
        });

        services.AddScoped<ISgdrcDbContext>(sp => sp.GetRequiredService<SgdrcDbContext>());
        services.AddScoped<INetworkShareStorage, NetworkShareStorageService>();
        services.AddScoped<IAuditHashChain, AuditHashChainService>();
        services.AddSingleton<IFuidExportGenerator, FuidCsvExportService>();
        services.AddHostedService<NightlyIntegrityWorker>();

        return services;
    }

    private static string ResolveConnectionString(IConfiguration configuration, DatabaseProvider provider)
    {
        var providerKey = provider.ToString();
        return configuration.GetConnectionString(providerKey)
            ?? configuration.GetConnectionString("DefaultConnection")
            ?? provider switch
            {
                DatabaseProvider.PostgreSql => "Host=localhost;Port=5432;Database=sgdrc_esap;Username=postgres;Password=postgres",
                DatabaseProvider.MySql => "Server=localhost;Port=3306;Database=sgdrc_esap;User=root;Password=root;",
                DatabaseProvider.SqlServer => "Server=localhost,1433;Database=sgdrc_esap;User Id=sa;Password=Your_strong_Password123!;TrustServerCertificate=True",
                DatabaseProvider.Sqlite => "Data Source=sgdrc_esap.db",
                DatabaseProvider.InMemory => "sgdrc_esap_memory",
                _ => throw new InvalidOperationException($"Sin cadena de conexión para {provider}")
            };
    }
}
