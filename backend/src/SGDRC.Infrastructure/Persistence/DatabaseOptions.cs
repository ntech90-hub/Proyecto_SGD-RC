namespace SGDRC.Infrastructure.Persistence;
/// <summary>
/// Representa la entidad o concepto de DatabaseProvider utilizado por la aplicación.
/// </summary>
public enum DatabaseProvider
{
    PostgreSql,
    MySql,
    SqlServer,
    Sqlite,
    InMemory
}
/// <summary>
/// Representa la entidad o concepto de DatabaseOptions utilizado por la aplicación.
/// </summary>
public sealed class DatabaseOptions
{
    public const string SectionName = "Database";

    /// <summary>
    /// Motor de base de datos activo: PostgreSql, MySql, SqlServer, Sqlite o InMemory.
    /// </summary>
    public string Provider { get; set; } = "PostgreSql";

    /// <summary>
    /// Si es true, crea/aplica el esquema y carga datos semilla iniciales cuando la base está vacía.
    /// SQLite usa migraciones; otros motores usan EnsureCreated.
    /// </summary>
    public bool AutoCreateAndSeed { get; set; } = true;
    public DatabaseProvider ResolveProvider() => Provider.Trim().ToLowerInvariant() switch
    {
        "postgres" or "postgresql" or "npgsql" => DatabaseProvider.PostgreSql,
        "mysql" or "mariadb" => DatabaseProvider.MySql,
        "mssql" or "sqlserver" or "sql_server" => DatabaseProvider.SqlServer,
        "sqlite" => DatabaseProvider.Sqlite,
        "memory" or "inmemory" or "in_memory" => DatabaseProvider.InMemory,
        _ => throw new InvalidOperationException(
            $"Motor de base de datos no soportado: '{Provider}'. Valores válidos: PostgreSql, MySql, SqlServer, Sqlite, InMemory.")
    };
}
