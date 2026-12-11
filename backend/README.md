# SGDRC — ESAP | Backend .NET 10 Core + Multi-Base de Datos + Swagger

Arquitectura **Clean Architecture + CQRS** para la gestión documental de Registros Calificados, Acreditación y Autoevaluación de la **Escuela Superior de Administración Pública (ESAP)**, alineada con:

- **Manual SGD (`EI-MA-001`)**: Serie `10`, Subseries `10.01`–`10.05`, foliación electrónica, Hoja de Control / FUID (Acuerdo AGN 042 de 2002) y nomenclatura estandarizada.
- **Procedimiento SACES (`FV-PT-019`)**: Creación, modificación y suspensión/cancelación de programas bajo Decreto 1330 de 2019.
- **Almacenamiento Atómico en Red (SMB/UNC)**: Streaming hasta `250 MB` con cálculo `SHA-256` simultáneo (`CryptoStream`), escritura `.tmp`, prevención de colisiones (`File.Move(..., overwrite: false)`) y protección contra *Path Traversal*.
- **Auditoría Append-Only Hash-Chain**: Registro inmutable en bitácora con encadenamiento `SHA-256` y verificación nocturna (`NightlyIntegrityWorker`).
- **Documentación Interactiva Swagger (OpenAPI 3.1)**: Disponible en `/swagger` mediante `Swashbuckle.AspNetCore 10.2.3`.

## Motores de Base de Datos Soportados

El sistema adapta automáticamente convenciones de esquemas, tipos de columnas y conversores según el valor de `Database:Provider` en `appsettings.json` (o variable de entorno `Database__Provider`):

1. **`PostgreSql`** (`Npgsql.EntityFrameworkCore.PostgreSQL 10.0.4`) — Soporta esquemas `sec`, `trd`, `doc`, `aud`, `jsonb`, `inet` y scripts SQL DDL ubicados en `../database/`.
2. **`MySql`** (`MySql.EntityFrameworkCore 10.0.12`) — Mapeo automático a tablas prefijadas (`sec_*`, `trd_*`, `doc_*`, `aud_*`).
3. **`SqlServer`** (`Microsoft.EntityFrameworkCore.SqlServer 10.0.13`) — Soporta esquemas `sec`, `trd`, `doc`, `aud` nativos en Microsoft SQL Server.
4. **`Sqlite`** (`Microsoft.EntityFrameworkCore.Sqlite 10.0.13`) — Ideal para despliegue local ligero (`Data Source=sgdrc_esap.db`), con conversión automática de `DateTimeOffset`.
5. **`InMemory`** (`Microsoft.EntityFrameworkCore.InMemory 10.0.13`) — Configurado por defecto en `appsettings.Development.json` para arranque inmediato y pruebas en Swagger sin dependencias externas.

## Requisitos
- **.NET 10 SDK** (`10.0.100` o superior)

## Puesta en Marcha y Swagger

1. Seleccionar el motor deseado en `src/SGDRC.Api/appsettings.json` (o `appsettings.Development.json`):
   ```json
   "Database": {
     "Provider": "PostgreSql", // PostgreSql | MySql | SqlServer | Sqlite | InMemory
     "AutoCreateAndSeed": true
   }
   ```
   *(Para PostgreSQL en producción también puedes ejecutar los scripts DDL en `../database/001_initial_schema_postgresql.sql` y `002_seed_data_postgresql.sql`).*

2. Limpiar caché previa, restaurar, compilar y ejecutar:
   ```bash
   dotnet clean SGDRC.ESAP.slnx
   dotnet restore SGDRC.ESAP.slnx
   dotnet build SGDRC.ESAP.slnx
   dotnet run --project src/SGDRC.Api/SGDRC.Api.csproj
   ```

3. Abrir la documentación interactiva **Swagger UI** en:
   - `https://localhost:<puerto>/swagger` o `http://localhost:<puerto>/swagger`
