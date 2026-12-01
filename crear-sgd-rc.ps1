$ErrorActionPreference = "Stop"

$root = "Solution.SGD-RC"
New-Item -ItemType Directory -Force -Path $root | Out-Null
Set-Location $root

# 1. Solución y estructura de carpetas de solución
dotnet new sln -n "Solution.SGD-RC"

# 2. Crear proyectos en src/
dotnet new classlib -f net10.0 -o "src/Core/SGD-RC.Domain"
dotnet new classlib -f net10.0 -o "src/Core/SGD-RC.Application"
dotnet new classlib -f net10.0 -o "src/Infrastructure/SGD-RC.Infrastructure"
dotnet new classlib -f net10.0 -o "src/Shared/SGD-RC.Shared"
dotnet new webapi   -f net10.0 -o "src/Presentation/SGD-RC.Api" --no-openapi:$false
dotnet new blazorwasm -f net10.0 -o "src/Presentation/SGD-RC.Client.Web" --pwa

# 3. Crear proyectos de pruebas en tests/
dotnet new xunit    -f net10.0 -o "tests/SGD-RC.Domain.UnitTests"
dotnet new xunit    -f net10.0 -o "tests/SGD-RC.Application.UnitTests"
dotnet new xunit    -f net10.0 -o "tests/SGD-RC.ArchitectureTests"
dotnet new xunit    -f net10.0 -o "tests/SGD-RC.IntegrationTests"

# 4. Agregar todos los proyectos a la solución
dotnet sln add (Get-ChildItem -Recurse -Filter "*.csproj" | ForEach-Object { $_.FullName })

# 5. Configurar referencias entre capas (Clean Architecture)
dotnet add "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" reference `
  "src/Core/SGD-RC.Domain/SGD-RC.Domain.csproj" `
  "src/Shared/SGD-RC.Shared/SGD-RC.Shared.csproj"

dotnet add "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" reference `
  "src/Core/SGD-RC.Domain/SGD-RC.Domain.csproj" `
  "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" `
  "src/Shared/SGD-RC.Shared/SGD-RC.Shared.csproj"

dotnet add "src/Presentation/SGD-RC.Api/SGD-RC.Api.csproj" reference `
  "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" `
  "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" `
  "src/Shared/SGD-RC.Shared/SGD-RC.Shared.csproj"

dotnet add "src/Presentation/SGD-RC.Client.Web/SGD-RC.Client.Web.csproj" reference `
  "src/Shared/SGD-RC.Shared/SGD-RC.Shared.csproj"

dotnet add "tests/SGD-RC.Domain.UnitTests/SGD-RC.Domain.UnitTests.csproj" reference `
  "src/Core/SGD-RC.Domain/SGD-RC.Domain.csproj"

dotnet add "tests/SGD-RC.Application.UnitTests/SGD-RC.Application.UnitTests.csproj" reference `
  "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" `
  "src/Core/SGD-RC.Domain/SGD-RC.Domain.csproj"

dotnet add "tests/SGD-RC.ArchitectureTests/SGD-RC.ArchitectureTests.csproj" reference `
  "src/Core/SGD-RC.Domain/SGD-RC.Domain.csproj" `
  "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" `
  "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" `
  "src/Shared/SGD-RC.Shared/SGD-RC.Shared.csproj" `
  "src/Presentation/SGD-RC.Api/SGD-RC.Api.csproj"

dotnet add "tests/SGD-RC.IntegrationTests/SGD-RC.IntegrationTests.csproj" reference `
  "src/Presentation/SGD-RC.Api/SGD-RC.Api.csproj" `
  "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj"

# 6. Paquetes NuGet esenciales
dotnet add "src/Core/SGD-RC.Application/SGD-RC.Application.csproj" package FluentValidation
dotnet add "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" package Microsoft.EntityFrameworkCore.SqlServer
dotnet add "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" package Microsoft.Extensions.Caching.Hybrid
dotnet add "src/Infrastructure/SGD-RC.Infrastructure/SGD-RC.Infrastructure.csproj" package Dapper
dotnet add "tests/SGD-RC.ArchitectureTests/SGD-RC.ArchitectureTests.csproj" package NetArchTest.Rules

# 7. Crear carpetas y archivos base del árbol
$files = @(
  # Domain
  "src/Core/SGD-RC.Domain/Abstractions/Entity.cs",
  "src/Core/SGD-RC.Domain/Abstractions/AggregateRoot.cs",
  "src/Core/SGD-RC.Domain/Abstractions/IDomainEvent.cs",
  "src/Core/SGD-RC.Domain/Abstractions/IUnitOfWork.cs",
  "src/Core/SGD-RC.Domain/Common/Error.cs",
  "src/Core/SGD-RC.Domain/Common/Result.cs",
  "src/Core/SGD-RC.Domain/Documentos/Entities/DocumentoExpediente.cs",
  "src/Core/SGD-RC.Domain/Documentos/ValueObjects/DocumentVersion.cs",
  "src/Core/SGD-RC.Domain/Documentos/ValueObjects/Sha256Hash.cs",
  "src/Core/SGD-RC.Domain/Documentos/ValueObjects/CheckOutLock.cs",
  "src/Core/SGD-RC.Domain/Documentos/Events/DocumentoCargadoEvent.cs",
  "src/Core/SGD-RC.Domain/Documentos/Repositories/IDocumentoExpedienteRepository.cs",
  "src/Core/SGD-RC.Domain/Documentos/Repositories/ISmbStorageService.cs",
  "src/Core/SGD-RC.Domain/Documentos/Errors/DocumentoErrors.cs",

  # Application
  "src/Core/SGD-RC.Application/Abstractions/Messaging/ICommand.cs",
  "src/Core/SGD-RC.Application/Abstractions/Messaging/IQuery.cs",
  "src/Core/SGD-RC.Application/Abstractions/Messaging/ICommandHandler.cs",
  "src/Core/SGD-RC.Application/Abstractions/Messaging/IQueryHandler.cs",
  "src/Core/SGD-RC.Application/Abstractions/Data/ISqlConnectionFactory.cs",
  "src/Core/SGD-RC.Application/Abstractions/Caching/ICacheService.cs",
  "src/Core/SGD-RC.Application/Abstractions/Clock/IDateTimeProvider.cs",
  "src/Core/SGD-RC.Application/Behaviors/ValidationBehavior.cs",
  "src/Core/SGD-RC.Application/Behaviors/LoggingAndTransactionBehavior.cs",
  "src/Core/SGD-RC.Application/Documentos/Commands/CargarDocumentoInicial/CargarDocumentoInicialCommand.cs",
  "src/Core/SGD-RC.Application/Documentos/Commands/CargarDocumentoInicial/CargarDocumentoInicialCommandHandler.cs",
  "src/Core/SGD-RC.Application/Documentos/Commands/CargarDocumentoInicial/CargarDocumentoInicialCommandValidator.cs",
  "src/Core/SGD-RC.Application/Documentos/Queries/GetDocumentoById/GetDocumentoByIdQuery.cs",
  "src/Core/SGD-RC.Application/Documentos/Queries/GetDocumentoById/GetDocumentoByIdQueryHandler.cs",
  "src/Core/SGD-RC.Application/Documentos/Queries/GetDocumentoById/DocumentoResponse.cs",

  # Infrastructure
  "src/Infrastructure/SGD-RC.Infrastructure/Persistence/WriteDb/SgdrcWriteDbContext.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/Persistence/ReadDb/SqlConnectionFactory.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/Persistence/Repositories/DocumentoExpedienteRepository.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/Persistence/Outbox/OutboxProcessor.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/Caching/HybridCacheService.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/Authentication/JwtClaimsPolicyExtensions.cs",
  "src/Infrastructure/SGD-RC.Infrastructure/ExternalServices/SmbStorageService.cs",

  # Shared
  "src/Shared/SGD-RC.Shared/Contracts/Documentos/Requests/CargarDocumentoRequest.cs",
  "src/Shared/SGD-RC.Shared/Contracts/Documentos/Responses/DocumentoCreadoResponse.cs",
  "src/Shared/SGD-RC.Shared/Validators/TrdCodeValidator.cs",
  "src/Shared/SGD-RC.Shared/Constants/ApiRoutes.cs",

  # Api
  "src/Presentation/SGD-RC.Api/Endpoints/DocumentosEndpoints.cs",
  "src/Presentation/SGD-RC.Api/Middleware/GlobalExceptionMiddleware.cs",
  "src/Presentation/SGD-RC.Api/Extensions/ServiceCollectionExtensions.cs",

  # Client.Web (Blazor WASM PWA)
  "src/Presentation/SGD-RC.Client.Web/Features/Documentos/CargarDocumento.razor",
  "src/Presentation/SGD-RC.Client.Web/Services/ApiClients/DocumentosApiClient.cs",
  "src/Presentation/SGD-RC.Client.Web/Services/Offline/OfflineSyncQueueService.cs",
  "src/Presentation/SGD-RC.Client.Web/Layout/MainLayout.razor",
  "src/Presentation/SGD-RC.Client.Web/Layout/NavMenu.razor",

  # Tests
  "tests/SGD-RC.Domain.UnitTests/DocumentoExpedienteTests.cs",
  "tests/SGD-RC.Application.UnitTests/CargarDocumentoInicialCommandValidatorTests.cs",
  "tests/SGD-RC.ArchitectureTests/CleanArchitectureDependencyTests.cs",
  "tests/SGD-RC.IntegrationTests/DocumentosApiIntegrationTests.cs"
)

foreach ($file in $files) {
  $dir = Split-Path -Parent $file
  if ($dir -and -not (Test-Path $dir)) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
  }
  if (-not (Test-Path $file)) {
    New-Item -ItemType File -Force -Path $file | Out-Null
  }
}

Write-Host "Estructura Solution.SGD-RC creada correctamente." -ForegroundColor Green