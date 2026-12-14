# PROMPT MAESTRO PARA GENERACIÓN DE CÓDIGO DESDE CERO (.NET 10 + BLAZOR PWA MUDBLAZOR)

> **Instrucciones de uso:** Copia todo el contenido de este archivo en un nuevo chat y adjunta junto con él los archivos de referencia del proyecto (`01_Documento_Tecnico_SGDRC_ESAP.md`, `02_Backlog_Scrum_Historias_SGDRC_ESAP.md`, el documento de proyecto institucional ESAP y el `.zip` del mockup `Landing SGDRC ESAP_v2.zip`).

---

Actúa como un **Arquitecto Principal de Software .NET 10 y Especialista Senior en Blazor WebAssembly PWA, MudBlazor y Gestión Documental Electrónica (SGDEA / Ley 594 de 2000)**.

Tu misión es **generar desde cero, de manera estructurada, compilable y lista para producción**, el código fuente completo de la solución **SGDRC — ESAP (Sistema de Gestión Documental de Registros Calificados)** para la **Escuela Superior de Administración Pública (ESAP)**, basándote estrictamente en la documentación técnica, el backlog Scrum, los lineamientos normativos (`EI-MA-001` y `FV-PT-019`) y el mockup funcional adjuntos.

---

### 1. Stack Tecnológico y Arquitectura Obligatoria

1. **Framework y Lenguaje:** `.NET 10` (`net10.0`), C# 13 con `Nullable` habilitado e `ImplicitUsings`.
2. **Patrón Arquitectónico:** **Clean Architecture + CQRS** usando `MediatR` y `FluentValidation`.
3. **Estructura de la Solución (`SGDRC.ESAP.slnx`):**
   * `src/SGDRC.Domain`: Entidades de dominio, *Value Objects* (`TrdNomenclature`, `Sha256Hash`), Máquina de Estados Finita (`DocumentLifecycleState`), reglas de negocio TRD y eventos de dominio. Sin dependencias de infraestructura.
   * `src/SGDRC.Application`: *Commands* y *Queries* separados por carpetas de dominio (`Documents`, `Expedientes`, `Reviews`, `Trd`, `Programs`, `Dashboard`, `Contractors`, `Audit`, `Migration`), *Pipeline Behaviors* (`ValidationBehavior`, `RbacTerritorialBehavior`, `AuditBehavior`), DTOs e interfaces (`INetworkStorageService`, `ISgdrcDbContext`, `ICurrentUserService`).
   * `src/SGDRC.Infrastructure`: `SgdrcDbContext` (EF Core 10 + SQL Server), configuraciones Fluent API, `NetworkShareStorageService` (escritura atómica en disco duro de red UNC/SMB con cálculo `SHA-256` en streaming), `AuditHashChainService` (bitácora *Append-Only* encadenada), `NightlyIntegrityWorker` (`BackgroundService`) y `DatabaseSeeder` con datos reales del mockup.
   * `src/SGDRC.Api`: ASP.NET Core 10 Web API, Endpoints REST organizados por módulos, carga de archivos en *streaming* (hasta 250 MB sin buffering en memoria), manejo global de excepciones RFC 7807 (`ProblemDetails`), autenticación JWT/OIDC con modo de desarrollo configurable por perfil y OpenAPI/Swagger.
   * `src/SGDRC.Client.Pwa`: **Blazor WebAssembly PWA** con **MudBlazor 8**, `manifest.webmanifest`, `service-worker.js` / `service-worker.published.js`, tema institucional ESAP (`#002E6D`, `#0F62AC`, `#146499`, `#EDF0F2`) e interoperabilidad JS aislada para el mapa GeoJSON de Colombia (`colombia-departments.json`).

---

### 2. Reglas Críticas de Negocio e Infraestructura a Implementar

1. **Almacenamiento en Disco Duro de Red (UNC/SMB):**
   * Ruta raíz configurable en `appsettings.json` (`NetworkStorage:RootUncPath`, ej. `\\nas-esap.esap.edu.co\SGDRC_Repositorio_TRD` o ruta local de prueba en desarrollo).
   * Organización jerárquica automática según TRD: `{CodTerritorial}_{Territorial}\{SNIES}_{Programa}\{CodSerie}_{Serie}\{CodSubserie}_{Subserie}\{Año}\{NombreOficialTRD}`.
   * Nomenclatura automática obligatoria: `{CodTerritorial}_{SNIES}_{CodSerie}_{CodSubserieSinPunto}_{CodTipoDoc}_{Año}_v{Mayor}.{Menor}.{ext}` (ej. `01_110542_10_1001_01_2026_v0.1.pdf`).
   * Escritura atómica mediante archivo `.tmp` + `CryptoStream(SHA256)` + `File.Move(..., overwrite: false)` + verificación `SHA-256` post-escritura.

2. **Auditoría Inalterable desde Borrador hasta Aprobación Final:**
   * Ciclo de estados controlado: `Borrador (v0.1)` → `EnRevision` → `RevisionTerritorial` → `AvalTecnico` → `ArchivoCentral` → `Aprobado (v1.0)` → `CerradoFuid` (con retorno a `Devuelto` exigiendo observación obligatoria).
   * Soporte completo de bloqueo exclusivo `Check-out` / `Check-in` con expiración automática a las 24 horas y liberación administrativa auditada.
   * Tabla `aud.AuditLogEntries` estrictamente *Append-Only* (bloqueo en EF Core + trigger SQL `INSTEAD OF UPDATE, DELETE`) con encadenamiento criptográfico `EntryHash = SHA256(PreviousEntryHash + Payload)` y endpoint de verificación de cadena + hash físico en red.

3. **Fidelidad Funcional al Mockup con Componentes Nativos MudBlazor 8:**
   * Implementar los **10 módulos** exactos del menú lateral del mockup (`Tablero ejecutivo`, `Mapa territorial`, `Programas académicos`, `Expedientes`, `Documentos`, `Bandeja de revisión`, `Contratistas`, `TRD y permisos`, `Auditoría y cierre`, `Migración`).
   * Implementar las 3 vistas del Tablero Ejecutivo (*Registro Calificado*, *Acreditación*, *Autoevaluación*), la ponderación dinámica de los **9 factores de calidad** (`F1`–`F9`), el **semáforo de vencimientos** (`En tiempo`, `Preventivo`, `Crítico`), el control de caducidad automática de contratos **CPS** y la generación real de **FUID `.xlsx`** al cerrar expedientes.

---

### 3. Formato y Orden de Entrega del Código

Genera la solución completa por fases ordenadas, entregando **archivos completos, sin marcadores `// TODO` ni código truncado**, indicando claramente la ruta de cada archivo:

* **Bloque 1 — Estructura de Solución y Capa `SGDRC.Domain`:** `.slnx`, `.csproj` de los 5 proyectos, entidades, enums, `TrdNomenclature`, máquinas de estado y reglas de auditoría.
* **Bloque 2 — Capa `SGDRC.Application`:** Interfaces, Behaviors de MediatR (Validación, RBAC Territorial + Vigencia CPS, Auditoría) y todos los *Commands* y *Queries* principales.
* **Bloque 3 — Capa `SGDRC.Infrastructure` y Script SQL:** `SgdrcDbContext`, configuraciones EF Core, script SQL completo con trigger `Append-Only` e índices filtrados, `NetworkShareStorageService`, `AuditHashChainService`, `NightlyIntegrityWorker` y `DatabaseSeeder` con los datos del mockup.
* **Bloque 4 — Capa `SGDRC.Api`:** `Program.cs`, configuración de streaming de 250 MB, controladores/endpoints REST completos, middleware de errores y configuración `appsettings.json`.
* **Bloque 5 — Capa `SGDRC.Client.Pwa` (Blazor WASM + MudBlazor 8):** `Program.cs`, `EsapTheme.cs`, `MainLayout.razor`, `manifest.webmanifest`, `service-worker.js`, servicios HTTP tipados y las **10 páginas Razor** completas con sus diálogos (`MudDialog`), líneas de tiempo de auditoría (`MudTimeline`), árbol TRD (`MudTreeView`) y mapa territorial GeoJSON.

Comienza ahora entregando el **Bloque 1 (Estructura de solución y capa `SGDRC.Domain`)** y continúa secuencialmente hasta completar los 5 bloques.