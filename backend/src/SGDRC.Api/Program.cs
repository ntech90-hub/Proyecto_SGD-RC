using Microsoft.AspNetCore.Http.Features;
using Microsoft.OpenApi;
using SGDRC.Application;
using SGDRC.Application.Abstractions;
using SGDRC.Infrastructure;
using SGDRC.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

// Límite institucional de 250 MB para streaming documental
const long MaxDocumentUploadBytes = 262_144_000;
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = MaxDocumentUploadBytes;
});

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = MaxDocumentUploadBytes;
});

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserContext, SGDRC.Api.Security.HttpCurrentUserContext>();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<SGDRC.Api.Middleware.GlobalExceptionHandler>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "SGDRC — ESAP API (.NET 10)",
        Version = "v1",
        Description = """
            API institucional del Sistema de Gestión Documental de Registros Calificados (SGDRC) de la ESAP,
            organizada por controladores de dominio (Sistema, Auth/RBAC, Territoriales, Programas SNIES,
            Expedientes/FUID, Documentos TRD, Bandeja de Revisión, Contratistas CPS, TRD Serie 10, Auditoría SHA-256 y Migración).

            Soporta 5 motores de base de datos (PostgreSQL, MySQL, MSSQL, SQLite e InMemory).

            Cabeceras opcionales para pruebas RBAC sin token JWT:
            - `X-ESAP-User`: usuario institucional (ej. `ricardo.grzon`, `laura.gomez`, `ana.martinez`)
            - `X-ESAP-Role`: código de rol (`ADMIN_DOCUMENTAL`, `COORDINADOR_TERRITORIAL`, `LIDER_ENTORNOS_VIRTUALES`, `DOCENTE_CONTRATISTA`, `ADMIN_TI`)
            """,
        Contact = new OpenApiContact
        {
            Name = "Dirección de Tecnologías e Información · ESAP",
            Email = "sgdrc@esap.edu.co"
        }
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Token JWT institucional emitido por el directorio activo / proveedor OIDC."
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = []
    });

    foreach (var xmlPath in Directory.GetFiles(AppContext.BaseDirectory, "*.xml", SearchOption.TopDirectoryOnly))
    {
        options.IncludeXmlComments(xmlPath, includeControllerXmlComments: true);
    }
});

var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:3000", "http://localhost:4200"];
builder.Services.AddCors(opts =>
{
    opts.AddPolicy("EsapCors", policy =>
        policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials());
});

var app = builder.Build();

await SgdrcDatabaseInitializer.EnsureInitializedAndSeededAsync(app.Services);

app.UseExceptionHandler();
app.UseCors("EsapCors");

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "SGDRC — ESAP API v1");
    options.RoutePrefix = "swagger";
    options.DocumentTitle = "SGDRC — ESAP · Documentación Swagger";
    options.DisplayRequestDuration();
});

app.MapControllers();

app.Run();
