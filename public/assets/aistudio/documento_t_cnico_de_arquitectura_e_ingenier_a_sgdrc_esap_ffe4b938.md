# DOCUMENTO TÉCNICO DE ARQUITECTURA E INGENIERÍA DE SOFTWARE
## Sistema de Gestión Documental de Registros Calificados (SGDRC — ESAP)

**Entidad:** Escuela Superior de Administración Pública (ESAP)  
**Unidades Líderes:** Subdirección Nacional Académica (SNA - 12_200), Subdirección Nacional de Servicios Académicos (SNSA - 12_300), Grupo de Administración Documental y Gestión de la Información (GADGI - 12_304) y Oficina TIC (12_140).  
**Stack Tecnológico:** .NET 10 (CQRS + Web API), Blazor WebAssembly PWA + MudBlazor 8, SQL Server 2022, Almacenamiento en Disco Duro de Red (UNC/SMB) con Integridad SHA-256.  
**Marco Normativo:** Ley 594 de 2000, Decreto 1080 de 2015, Acuerdo AGN 001 de 2024, Decreto MEN 1330 de 2019, Resolución MEN 021795 de 2020, Manual de Gestión Documental ESAP (`EI-MA-001` v1), Procedimiento de Programas Académicos (`FV-PT-019` v1) y Resolución ESAP `SC-455` de 2025.

---

## 1. Propósito, Alcance y Contexto Institucional

El **SGDRC — ESAP** es una plataforma de gestión documental, orquestación de flujos de aseguramiento de la calidad y preservación archivística diseñada para gobernar el ciclo de vida completo de los expedientes de **Registro Calificado**, **Acreditación en Alta Calidad (CNA)** y **Autoevaluación** en la Sede Central y las 16 Direcciones Territoriales (`12_100_1` a `12_100_16`).

### 1.1 Alcance Funcional y Módulos del Sistema
A partir de la verificación integral del prototipo funcional (*Mockup SGDRC ESAP*), el sistema contempla **10 módulos operativos** agrupados en tres dominios funcionales:

1. **Dominio de Gestión:**
   * **Tablero Ejecutivo:** Vista tricapa (*Registro Calificado*, *Acreditación*, *Autoevaluación y Autorregulación*), cálculo de avance ponderado sobre los **9 factores de calidad**, calendario institucional y **semáforo de vencimientos** (`En tiempo`, `Preventivo`, `Crítico`).
   * **Mapa Territorial:** Distribución geográfica interdepartamental de oferta académica, programas activos y expedientes en curso por sede territorial.
   * **Programas Académicos:** Catálogo maestro SNIES, niveles de formación, modalidades, créditos, resoluciones vigentes del MEN y fechas de expiración.
   * **Expedientes:** Gestión de trámites (`Registro nuevo`, `Renovación`, `Modificación`, `Suspensión/Cancelación`, `Autoevaluación`), control de etapas (`Elaboración`, `Revisión territorial`, `Aval técnico`, `Archivo Central`, `Radicado SACES`) y cierre con Índice Electrónico FUID.
   * **Documentos:** Repositorio documental por expediente con carga en *streaming* (hasta 250 MB), bloqueo exclusivo (`Check-out` / `Check-in`), versionamiento controlado (`v0.x` → `v1.0`) y visor técnico de metadatos y hash `SHA-256`.
2. **Dominio de Flujos:**
   * **Bandeja de Revisión:** Cola de trabajo para revisores territoriales, técnicos (Entornos Virtuales / Aseguramiento de la Calidad) y Archivo Central, con flujo de aprobación o devolución con observaciones vinculadas a versión.
   * **Contratistas (CPS):** Vinculación de contratos de prestación de servicios a programas y territoriales, con caducidad automática de permisos de escritura al vencerse el plazo contractual.
3. **Dominio de Administración y Cumplimiento:**
   * **TRD y Permisos (RBAC):** Árbol jerárquico de Series, Subseries (`10.01` a `10.05`) y Tipos Documentales, tiempos de retención (gestión/central), disposición final y matriz de permisos por rol y alcance territorial.
   * **Auditoría y Cierre:** Bitácora *Append-Only* con encadenamiento criptográfico (`Hash-Chain SHA-256`) desde la creación en `Borrador` hasta la `Aprobación Final` y cierre FUID.
   * **Migración:** Bandeja de saneamiento para clasificar documentos históricos sin tipología TRD y reubicarlos físicamente en el repositorio de red.

---

## 2. Arquitectura de Software (.NET 10 CQRS + Blazor PWA)

La solución implementa **Clean Architecture** combinada con **CQRS (Command Query Responsibility Segregation)** mediante `MediatR`, separando estricto control transaccional y operaciones de entrada/salida en red (`Commands`) de las consultas analíticas de alta velocidad (`Queries`).

### 2.1 Diagrama de Arquitectura Lógica

```text
+-----------------------------------------------------------------------------------+
|                        CLIENTE PWA (Blazor WebAssembly .NET 10)                   |
|  MudBlazor 8 UI  |  Service Worker (Offline Cache)  |  JSInterop (Mapa GeoJSON)   |
+-----------------------------------------+-----------------------------------------+
                                          | HTTPS / TLS 1.3 (JWT / OIDC)
                                          v
+-----------------------------------------------------------------------------------+
|                        SGDRC.Api (ASP.NET Core 10 Web API)                        |
|  Minimal APIs / Controllers  |  RFC 7807 ProblemDetails  |  Streaming Upload      |
+-----------------------------------------+-----------------------------------------+
                                          | MediatR Pipeline
                    +---------------------+---------------------+
                    |                                           |
                    v                                           v
+---------------------------------------+   +---------------------------------------+
|       CQRS COMMAND PIPELINE           |   |         CQRS QUERY PIPELINE           |
|  - ValidationBehavior (FluentValid.)  |   |  - AsNoTracking Projections           |
|  - RbacTerritorialBehavior            |   |  - Filtered & Covering Indexes        |
|  - TrdNomenclatureGenerator           |   |  - Dashboard Factor Aggregator        |
|  - AuditHashChainService              |   |  - Audit Timeline Verifier            |
+-------------------+-------------------+   +-------------------+-------------------+
                    |                                           |
        +-----------+-----------+                               |
        |                       |                               |
        v                       v                               v
+---------------+   +---------------------------------------------------------------+
|  NAS / SMB    |   |                   SQL SERVER 2022 (SGDRC_DB)                  |
|  Disco de Red |   |  [sec] Usuarios/RBAC | [trd] Series/Subseries                 |
|  UNC Path     |   |  [doc] Programas/Expedientes/Versiones                        |
|  SHA-256 I/O  |   |  [aud] AuditLogEntries (Append-Only + Trigger + Hash-Chain)   |
+---------------+   +---------------------------------------------------------------+
```

### 2.2 Estructura de Proyectos de la Solución (`SGDRC.ESAP.slnx`)

```text
SGDRC.ESAP/
├── SGDRC.ESAP.slnx
├── src/
│   ├── SGDRC.Domain/                 # Entidades, ValueObjects, FSM, Excepciones de Dominio (Cero dependencias externas)
│   ├── SGDRC.Application/            # Commands, Queries, Handlers, Validators, DTOs, Interfaces de Infraestructura
│   ├── SGDRC.Infrastructure/         # EF Core 10, SQL Server, NetworkShareStorageService (SMB), BackgroundWorkers
│   ├── SGDRC.Api/                    # Endpoints REST, Streaming Uploads, Auth/RBAC, OpenAPI, Middleware
│   └── SGDRC.Client.Pwa/             # Blazor WebAssembly PWA, MudBlazor 8, Servicios HTTP, Service Worker
└── tests/
    ├── SGDRC.Domain.Tests/           # Pruebas unitarias de FSM, Nomenclatura TRD y Hash-Chain
    └── SGDRC.Application.Tests/      # Pruebas de handlers CQRS y reglas de autorización territorial
```

---

## 3. Reglas de Negocio, Gobernanza TRD y Almacenamiento en Red

### 3.1 Estructura Jerárquica y Nomenclatura Oficial en Disco de Red (SMB/UNC)
Todo archivo almacenado en el recurso compartido institucional (`\\nas-esap.esap.edu.co\SGDRC_Repositorio_TRD`) debe seguir de manera obligatoria e inalterable la jerarquía de directorios derivada de la TRD y el Manual `EI-MA-001`:

* **Ruta Física Relativa:**  
  `{CodTerritorial}_{NombreTerritorial}\{SNIES}_{NombrePrograma}\{CodSerie}_{NombreSerie}\{CodSubserie}_{NombreSubserie}\{Año}\{NombreArchivoOficial}`
* **Patrón de Nombramiento Oficial:**  
  `{CodTerritorial}_{SNIES}_{CodSerie}_{CodSubserieSinPunto}_{CodTipoDoc}_{Año}_v{Mayor}.{Menor}.{ext}`  
  *Ejemplo Borrador:* `01_110542_10_1001_01_2026_v0.1.pdf`  
  *Ejemplo Aprobado:* `01_110542_10_1001_01_2026_v1.0.pdf`

### 3.2 Protocolo de Escritura Atómica e Integridad Criptográfica (`Zero-Corruption`)
1. El cliente envía el archivo mediante `multipart/form-data` en *streaming* (hasta 250 MB) sin cargarlo completo en la memoria RAM del servidor.
2. `NetworkShareStorageService` crea un archivo temporal oculto (`.{Guid}.tmp`) en el directorio destino de red.
3. Mientras se escriben los bloques (`80 KB`), un `CryptoStream` calcula el hash `SHA-256` en tiempo real.
4. Al finalizar el flujo, el archivo `.tmp` se promueve atómicamente mediante `File.Move(temp, target, overwrite: false)` (garantizando que ninguna versión previa sea sobrescrita).
5. Se ejecuta una lectura de verificación `SHA-256` sobre el archivo final en red; si existe discrepancia, se elimina el archivo y se aborta la transacción SQL.
6. Un `BackgroundService` nocturno (`02:00 AM`) audita aleatoriamente o de forma integral los hashes registrados en SQL Server contra los archivos físicos en el NAS.

### 3.3 Flujo de Estados y Control de Versiones (`Borrador` → `Aprobación Final`)
* **Versionamiento Menor (`v0.1`, `v0.2`, ...):** Aplica mientras el documento transita por `Borrador`, `EnRevision`, `RevisionTerritorial`, `AvalTecnico` y `Devuelto`. Cada `Check-in` tras una corrección incrementa `MinorVersion + 1`.
* **Bloqueo Exclusivo (`Check-out` / `Check-in`):** Impide colisiones de edición. Incluye expiración automática (`TTL = 24 horas`) y facultad de desbloqueo forzado auditado para el `Administrador Documental`.
* **Promoción a Versión Oficial (`v1.0`, `v2.0`, ...):** Al ejecutarse el comando `ApproveDocumentFinalCommand`, el sistema incrementa `MajorVersion`, reinicia `MinorVersion = 0`, sella el estado `Aprobado` y registra el evento `APROBACION` con la huella `SHA-256` definitiva.

### 3.4 Bitácora de Auditoría Inalterable (`Append-Only Hash-Chain`)
Cada cambio de estado o interacción crítica genera una entrada en `aud.AuditLogEntries`:
* **Encadenamiento:** `EntryHash = SHA256(PreviousEntryHash | EventId | DocumentRecordId | ActionCode | ActorUserName | PreviousState->NewState | VersionTag | FileSha256 | OccurredAtUtc)`.
* **Protección Física:** Un trigger `INSTEAD OF UPDATE, DELETE` en SQL Server y una validación en `SgdrcDbContext.SaveChangesAsync` impiden la modificación o eliminación de registros históricos.

---

## 4. Modelo de Base de Datos Optimizado (SQL Server)

El esquema relacional se divide en cuatro esquemas lógicos (`sec`, `trd`, `doc`, `aud`) aplicando claves primarias secuenciales (`NEWSEQUENTIALID()`), columnas calculadas persistidas, índices filtrados para bandejas operativas e índices cubrientes (`INCLUDE`) para consultas analíticas.

```sql
CREATE SCHEMA trd;
GO
CREATE SCHEMA doc;
GO
CREATE SCHEMA sec;
GO
CREATE SCHEMA aud;
GO

-- 1. SEGURIDAD, TERRITORIALES Y CONTRATISTAS (sec)
CREATE TABLE sec.Territorials (
    TerritorialId       INT IDENTITY(1,1) PRIMARY KEY,
    Code                CHAR(2) NOT NULL UNIQUE,          -- '01' Sede Central, '02'..'17' Territoriales
    Name                NVARCHAR(120) NOT NULL,
    DepartmentDaneCode  CHAR(2) NULL,
    IsActive            BIT NOT NULL DEFAULT 1
);

CREATE TABLE sec.Roles (
    RoleId              TINYINT PRIMARY KEY,
    Code                VARCHAR(40) NOT NULL UNIQUE,
    Name                NVARCHAR(100) NOT NULL,
    CanApprove          BIT NOT NULL DEFAULT 0,
    CanManageTrd        BIT NOT NULL DEFAULT 0,
    CanCloseExpediente  BIT NOT NULL DEFAULT 0,
    ScopeLevel          VARCHAR(20) NOT NULL              -- Asignado, Territorial, Nacional, Tecnico
);

CREATE TABLE sec.Users (
    UserId              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    UserName            VARCHAR(80) NOT NULL UNIQUE,
    Email               NVARCHAR(160) NOT NULL UNIQUE,
    FullName            NVARCHAR(160) NOT NULL,
    TerritorialId       INT NULL REFERENCES sec.Territorials(TerritorialId),
    IsActive            BIT NOT NULL DEFAULT 1,
    CreatedAtUtc        DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE sec.UserRoles (
    UserId              UNIQUEIDENTIFIER NOT NULL REFERENCES sec.Users(UserId),
    RoleId              TINYINT NOT NULL REFERENCES sec.Roles(RoleId),
    TerritorialId       INT NULL REFERENCES sec.Territorials(TerritorialId),
    AssignedAtUtc       DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_UserRoles PRIMARY KEY (UserId, RoleId)
);

-- 2. TABLAS DE RETENCIÓN DOCUMENTAL (trd)
CREATE TABLE trd.Series (
    SeriesId            INT IDENTITY(1,1) PRIMARY KEY,
    Code                VARCHAR(10) NOT NULL UNIQUE,      -- Ej: '10' Registros Calificados
    Name                NVARCHAR(150) NOT NULL,
    IsActive            BIT NOT NULL DEFAULT 1
);

CREATE TABLE trd.Subseries (
    SubseriesId                 INT IDENTITY(1,1) PRIMARY KEY,
    SeriesId                    INT NOT NULL REFERENCES trd.Series(SeriesId),
    Code                        VARCHAR(15) NOT NULL UNIQUE, -- Ej: '10.01' .. '10.05'
    Name                        NVARCHAR(180) NOT NULL,
    RetentionManagementYears    TINYINT NOT NULL DEFAULT 5,
    RetentionCentralYears       TINYINT NOT NULL DEFAULT 10,
    FinalDisposition            TINYINT NOT NULL DEFAULT 1,  -- 1: ConservacionTotal, 2: Eliminacion, 3: Seleccion
    AllowedExtensions           VARCHAR(100) NOT NULL DEFAULT '.pdf,.docx,.xlsx',
    IsActive                    BIT NOT NULL DEFAULT 1
);

CREATE TABLE trd.DocumentTypes (
    DocumentTypeId      INT IDENTITY(1,1) PRIMARY KEY,
    SubseriesId         INT NOT NULL REFERENCES trd.Subseries(SubseriesId),
    Code                VARCHAR(10) NOT NULL,             -- Ej: '01' Denominación, '02' Justificación
    Name                NVARCHAR(180) NOT NULL,
    QualityFactorCode   VARCHAR(5) NULL,                  -- F1..F9 (Decreto 1330 / CNA)
    FactorWeight        DECIMAL(5,2) NOT NULL DEFAULT 0,
    CONSTRAINT UQ_Subseries_DocType UNIQUE (SubseriesId, Code)
);

-- 3. PROGRAMAS, EXPEDIENTES Y DOCUMENTOS EN RED (doc)
CREATE TABLE doc.AcademicPrograms (
    ProgramId           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    SniesCode           VARCHAR(20) NOT NULL UNIQUE,
    Name                NVARCHAR(220) NOT NULL,
    AcademicLevel       VARCHAR(40) NOT NULL,
    Modality            VARCHAR(40) NOT NULL,
    TerritorialId       INT NOT NULL REFERENCES sec.Territorials(TerritorialId),
    ResolutionNumber    VARCHAR(30) NULL,
    ResolutionDate      DATE NULL,
    ExpirationDate      DATE NULL,
    Credits             SMALLINT NOT NULL,
    DurationSemesters   TINYINT NOT NULL,
    Status              VARCHAR(40) NOT NULL,
    AccreditationStatus VARCHAR(60) NULL,
    NextSelfEvalPeriod  VARCHAR(15) NULL
);

CREATE TABLE sec.ContractorAssignments (
    AssignmentId        UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    UserId              UNIQUEIDENTIFIER NOT NULL REFERENCES sec.Users(UserId),
    ContractNumber      VARCHAR(40) NOT NULL UNIQUE,
    ProgramId           UNIQUEIDENTIFIER NOT NULL REFERENCES doc.AcademicPrograms(ProgramId),
    TerritorialId       INT NOT NULL REFERENCES sec.Territorials(TerritorialId),
    StartDate           DATE NOT NULL,
    EndDate             DATE NOT NULL,
    IsActive            AS CASE WHEN CAST(SYSUTCDATETIME() AS DATE) <= EndDate THEN CAST(1 AS BIT) ELSE CAST(0 AS BIT) END
);

CREATE TABLE doc.Expedientes (
    ExpedienteId        UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    RadicadoCode        VARCHAR(30) NOT NULL UNIQUE,
    ProgramId           UNIQUEIDENTIFIER NOT NULL REFERENCES doc.AcademicPrograms(ProgramId),
    ProcessType         VARCHAR(50) NOT NULL,             -- Registro nuevo, Renovacion, Modificacion, Suspension, Autoevaluacion
    ProcessYear         SMALLINT NOT NULL,
    CurrentStage        VARCHAR(50) NOT NULL,
    IsClosed            BIT NOT NULL DEFAULT 0,
    ClosedAtUtc         DATETIME2(3) NULL,
    ClosedByUserId      UNIQUEIDENTIFIER NULL REFERENCES sec.Users(UserId),
    FuidSha256Hash      CHAR(64) NULL,
    CreatedAtUtc        DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE doc.DocumentRecords (
    DocumentRecordId    UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    ExpedienteId        UNIQUEIDENTIFIER NOT NULL REFERENCES doc.Expedientes(ExpedienteId),
    SubseriesId         INT NOT NULL REFERENCES trd.Subseries(SubseriesId),
    DocumentTypeId      INT NOT NULL REFERENCES trd.DocumentTypes(DocumentTypeId),
    Title               NVARCHAR(250) NOT NULL,
    CurrentState        TINYINT NOT NULL DEFAULT 1,       -- 1:Borrador, 2:EnRevision, 3:Devuelto, 4:AvalTecnico, 5:RevTerritorial, 6:Aprobado, 7:CerradoFuid
    MajorVersion        SMALLINT NOT NULL DEFAULT 0,
    MinorVersion        SMALLINT NOT NULL DEFAULT 1,
    CurrentVersionTag   AS CONCAT('v', MajorVersion, '.', MinorVersion) PERSISTED,
    ActiveFileName      NVARCHAR(260) NOT NULL,
    ActiveNetworkPath   NVARCHAR(600) NOT NULL,
    ActiveSha256Hash    CHAR(64) NOT NULL,
    IsCheckedOut        BIT NOT NULL DEFAULT 0,
    CheckedOutByUserId  UNIQUEIDENTIFIER NULL REFERENCES sec.Users(UserId),
    CheckedOutExpiresAt DATETIME2(3) NULL,
    OwnerUserId         UNIQUEIDENTIFIER NOT NULL REFERENCES sec.Users(UserId),
    UpdatedAtUtc        DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    RowVer              ROWVERSION NOT NULL
);

CREATE TABLE doc.DocumentVersions (
    VersionId           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    DocumentRecordId    UNIQUEIDENTIFIER NOT NULL REFERENCES doc.DocumentRecords(DocumentRecordId),
    MajorVersion        SMALLINT NOT NULL,
    MinorVersion        SMALLINT NOT NULL,
    VersionTag          VARCHAR(20) NOT NULL,
    OfficialFileName    NVARCHAR(260) NOT NULL,
    NetworkRelativePath NVARCHAR(600) NOT NULL,
    Sha256Hash          CHAR(64) NOT NULL,
    FileSizeBytes       BIGINT NOT NULL,
    PageCount           INT NULL,
    StateSnapshot       TINYINT NOT NULL,
    ChangeSummary       NVARCHAR(500) NOT NULL,
    UploadedByUserId    UNIQUEIDENTIFIER NOT NULL REFERENCES sec.Users(UserId),
    CreatedAtUtc        DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Doc_Version UNIQUE (DocumentRecordId, MajorVersion, MinorVersion)
);

CREATE TABLE doc.DocumentComments (
    CommentId           UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
    DocumentRecordId    UNIQUEIDENTIFIER NOT NULL REFERENCES doc.DocumentRecords(DocumentRecordId),
    VersionTag          VARCHAR(20) NOT NULL,
    AuthorUserId        UNIQUEIDENTIFIER NOT NULL REFERENCES sec.Users(UserId),
    CommentText         NVARCHAR(2000) NOT NULL,
    IsReturnObservation BIT NOT NULL DEFAULT 0,
    CreatedAtUtc        DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 4. AUDITORÍA INALTERABLE APPEND-ONLY CON HASH-CHAIN (aud)
CREATE TABLE aud.AuditLogEntries (
    SequenceId          BIGINT IDENTITY(1,1) PRIMARY KEY,
    EventId             UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() UNIQUE,
    DocumentRecordId    UNIQUEIDENTIFIER NULL,
    ExpedienteId        UNIQUEIDENTIFIER NULL,
    ActionCode          VARCHAR(30) NOT NULL,
    ActorUserName       VARCHAR(80) NOT NULL,
    ActorRole           VARCHAR(60) NOT NULL,
    IpAddress           VARCHAR(45) NOT NULL,
    PreviousState       VARCHAR(30) NULL,
    NewState            VARCHAR(30) NULL,
    VersionTag          VARCHAR(20) NULL,
    FileSha256          CHAR(64) NULL,
    Details             NVARCHAR(1000) NOT NULL,
    PreviousEntryHash   CHAR(64) NOT NULL,
    EntryHash           CHAR(64) NOT NULL,
    OccurredAtUtc       DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TRIGGER aud.TR_AuditLog_PreventTampering
ON aud.AuditLogEntries
INSTEAD OF UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    THROW 51000, 'SEGURIDAD SGDRC: La bitácora de auditoría es estrictamente inmutable (Append-Only).', 1;
END;
GO

-- 5. ÍNDICES OPTIMIZADOS CQRS
CREATE NONCLUSTERED INDEX IX_DocumentRecords_ReviewInbox
ON doc.DocumentRecords (CurrentState, UpdatedAtUtc DESC)
INCLUDE (Title, ExpedienteId, CurrentVersionTag, OwnerUserId, ActiveFileName)
WHERE CurrentState IN (2, 4, 5);

CREATE NONCLUSTERED INDEX IX_DocumentRecords_Expediente_Trd
ON doc.DocumentRecords (ExpedienteId, SubseriesId, DocumentTypeId)
INCLUDE (Title, CurrentState, CurrentVersionTag, ActiveNetworkPath, ActiveSha256Hash, IsCheckedOut);

CREATE NONCLUSTERED INDEX IX_AcademicPrograms_Expiration
ON doc.AcademicPrograms (TerritorialId, ExpirationDate)
INCLUDE (SniesCode, Name, Status, AccreditationStatus);

CREATE NONCLUSTERED INDEX IX_AuditLog_Document_Timeline
ON aud.AuditLogEntries (DocumentRecordId, SequenceId ASC)
INCLUDE (ActionCode, ActorUserName, PreviousState, NewState, VersionTag, FileSha256, OccurredAtUtc);
GO
```

---

## 5. Requerimientos Funcionales y No Funcionales

### 5.1 Requerimientos Funcionales (RF)
* **RF-01 Parametrización TRD:** CRUD jerárquico de Series, Subseries, Tipos Documentales, tiempos de retención, disposición final, pesos de factores de calidad (`F1`–`F9`) y extensiones permitidas.
* **RF-02 Almacenamiento Jerárquico en Disco de Red:** Generación automática de rutas UNC/SMB y renombre oficial TRD al cargar cualquier versión documental.
* **RF-03 Versionamiento Controlado (`v0.x` → `v1.0`):** Gestión de versiones menores en fase de elaboración/revisión y promoción automática a versión mayor oficial al aprobarse.
* **RF-04 Control de Concurrencia (`Check-out` / `Check-in`):** Bloqueo exclusivo de edición con expiración automática a las 24 horas y liberación administrativa auditada.
* **RF-05 Flujo Multietapa de Revisión y Aprobación:** Transiciones controladas (`Borrador` → `EnRevision` → `RevisionTerritorial` → `AvalTecnico` → `ArchivoCentral` → `Aprobado`), permitiendo devolución a `Devuelto` con observación obligatoria.
* **RF-06 Auditoría Inalterable de Ciclo Completo:** Registro automático de eventos con huella `SHA-256`, IP, rol, usuario y encadenamiento criptográfico verificable.
* **RF-07 Tablero Ejecutivo Tricapa y Semáforo de Vencimientos:** Indicadores por programa y territorial para *Registro Calificado*, *Acreditación* y *Autoevaluación*, ponderación de 9 factores y alertas de vencimiento.
* **RF-08 Mapa Territorial Interactivo:** Visualización geográfica de Colombia con indicadores de programas, expedientes y alertas por sede territorial.
* **RF-09 Gestión de Contratistas (CPS):** Vinculación de contratos CPS a programas/territoriales y revocación automática de edición al vencimiento del contrato.
* **RF-10 Saneamiento de Legado y Cierre FUID:** Clasificación asistida de archivos históricos hacia carpetas TRD y cierre formal de expedientes generando el índice electrónico FUID `.xlsx`/`.pdf`.

### 5.2 Requerimientos No Funcionales (RNF)
* **RNF-01 Arquitectura CQRS (.NET 10):** Separación estricto de comandos y consultas mediante MediatR.
* **RNF-02 Blazor WebAssembly PWA + MudBlazor 8:** Aplicación instalable, responsiva, con temática institucional ESAP (`#002E6D`, `#0F62AC`, `#EDF0F2`) y soporte de caché *Service Worker*.
* **RNF-03 Integridad Criptográfica en Red (`Zero-Corruption`):** Validación `SHA-256` en *streaming* durante la escritura `.tmp` y post-promoción en SMB.
* **RNF-04 Inmutabilidad de Auditoría:** Tabla `Append-Only` protegida por trigger SQL, interceptores EF Core y `Hash-Chain SHA-256`.
* **RNF-05 Rendimiento:** Consultas P95 inferiores a `400 ms` mediante índices filtrados y cubrientes.
* **RNF-06 Seguridad RBAC + Alcance Territorial:** Control de acceso granular por rol (`Docente/Contratista`, `Coordinador Territorial`, `Líder Entornos Virtuales`, `Administrador Documental`, `Administrador TI`) y alcance (`Asignado`, `Territorial`, `Nacional`).