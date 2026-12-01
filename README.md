# SGDRC-ESAP — Sistema de Gestión Documental y Control de Registros Calificados

[![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet)](https://dotnet.microsoft.com/)
[![Architecture](https://img.shields.io/badge/Architecture-Clean%20Architecture%20%2B%20CQRS-0A66C2)](#arquitectura-de-la-solución)
[![Normativa](https://img.shields.io/badge/Normativa-Ley%20594%20%7C%20Decreto%201330-2E7D32)](#marco-normativo)
[![Frontend](https://img.shields.io/badge/Frontend-Blazor%20WASM%20PWA-7A1FA2)](#frontend-pwa)

Plataforma web empresarial en **.NET 10** desarrollada para la **Escuela Superior de Administración Pública (ESAP) – Subdirección de Entornos Virtuales**, orientada a centralizar la gestión documental bajo Tablas de Retención Documental (TRD), garantizar la integridad criptográfica SHA-256 sobre almacenamiento SMB aislado y orquestar los flujos de aseguramiento de la calidad de Registros Calificados ante el MEN (Decreto 1330 de 2019 / SACES) en **Sede Central y las 16 Direcciones Territoriales**.

---

## Tabla de Contenido

1. [Problema que Resuelve](#1-problema-que-resuelve)
2. [Marco Normativo](#2-marco-normativo)
3. [Pilares Funcionales](#3-pilares-funcionales)
4. [Arquitectura de la Solución](#4-arquitectura-de-la-solución)
5. [Estructura del Repositorio](#5-estructura-del-repositorio)
6. [Seguridad e Integridad Documental](#6-seguridad-e-integridad-documental)
7. [Roles y Control de Acceso (RBAC)](#7-roles-y-control-de-acceso-rbac)
8. [Requisitos Previos e Instalación](#8-requisitos-previos-e-instalación)
9. [Pruebas Automatizadas](#9-pruebas-automatizadas)
10. [Autoría](#10-autoría)

---

## 1. Problema que Resuelve

* **Aislamiento del Servidor SMB:** Elimina el acceso humano directo a carpetas compartidas en red; únicamente la cuenta de servicio gMSA de la aplicación escribe o lee en el repositorio físico.
* **Control de Concurrencia y Versionamiento:** Sustituye archivos duplicados mediante bloqueo exclusivo (**Check-Out / Check-In**) y diferencia versiones borrador (`v0.x`) de versiones aprobadas oficiales (`v1.0+`).
* **Cumplimiento Archivístico TRD / FUID:** Renombra y organiza automáticamente los documentos según la jerarquía TRD oficial e incorpora cierre electrónico inmutable con exportación de índice FUID.
* **Trazabilidad Decreto 1330 / SACES:** Estandariza evidencias por condiciones de calidad institucionales y de programa, habilitando flujos diferenciados por modalidad (Presencial, Distancia y Virtual) y alertas tempranas de vencimiento.

---

## 2. Marco Normativo

* **Ley 594 de 2000:** Ley General de Archivos de Colombia (obligatoriedad de TRD, trazabilidad e integridad).
* **Acuerdo AGN 004 de 2019:** Reglamentación de Tablas de Retención Documental (TRD) y cierre electrónico de expedientes.
* **Decreto 1330 de 2019 (MEN):** Condiciones de calidad institucionales y de programa para obtención, renovación y modificación de Registros Calificados.
* **Resolución 021795 de 2020:** Parámetros de evaluación para programas en modalidades Virtual y a Distancia.

---

## 3. Pilares Funcionales

### Componente A — Gestión Administrativa y Archivística
* **Autonomenclatura TRD:** `[TERRITORIAL]_[SNIES]_[SERIE]_[SUBSERIE]_[TIPODOC]_[AÑO]_v[MAYOR].[MENOR].[ext]`.
* **Check-Out / Check-In:** Préstamo exclusivo para edición local y liberación con incremento de versión menor (`v0.1` -> `v0.2`), además de liberación administrativa justificada.
* **Integridad SHA-256:** Cálculo al vuelo con `IncrementalHash` durante el streaming (hasta 250 MB) y verificación previa a cada descarga.
* **Gestión de Contratistas:** Vinculación contractual por programa SNIES y revocación automática al vencimiento de `FechaFin`.
* **Cierre Electrónico y FUID:** Sellado inmutable del expediente radicado en SACES y generación del índice electrónico JSON/FUID.
* **Bandeja de Saneamiento:** Clasificación asistida de archivos legados hacia el árbol oficial TRD.

### Componente B — Gestión Académica (Decreto 1330)
* **Ciclo de Vida de Trámites:** Registro Calificado Nuevo, Renovación, Modificación y Radicación SACES.
* **Motor de Flujos Parametrizable:**
  * **Flujo Tipo A (Presencial Territorial):** Elaboración -> Coordinación Territorial -> Calidad Sede Central (`v1.0`).
  * **Flujo Tipo B (Virtual / Distancia / Posgrado):** Elaboración -> Coordinación Territorial -> Subdirección de Entornos Virtuales -> Archivo Central (`v1.0`).
* **Devoluciones con Observaciones:** Rechazo trazable con justificación obligatoria (mínimo 20 caracteres) y retorno a etapa de subsanación.
* **Semáforo de Vencimientos:** Verde (`> 24 meses`), Amarillo (`18–24 meses`), Naranja (`12–18 meses`) y Rojo (`<= 12 meses`).

---

## 4. Arquitectura de la Solución

La solución implementa **Clean Architecture**, **CQRS** con Vertical Slices, **Outbox Pattern**, caché híbrida (`HybridCache` en .NET 10) y una **PWA en Blazor WebAssembly** con soporte de cola de sincronización local:

```text
[ Blazor WASM PWA (SGD-RC.Client.Web) ]
                 │  HTTPS / JWT (Active Directory)
                 ▼
[ Minimal API RESTful (SGD-RC.Api) ]
                 │  Commands / Queries + Pipeline Behaviors
                 ▼
[ Application Layer (SGD-RC.Application) ] ──► [ Domain Layer (SGD-RC.Domain) ]
                 │                                  (Agregados, ValueObjects, Result)
                 ▼
[ Infrastructure Layer (SGD-RC.Infrastructure) ]
   ├── WriteDb (EF Core 10 + AuditoriaPistas Append-Only)
   ├── ReadDb (Dapper + Vistas SQL)
   ├── HybridCache (.NET 10)
   └── SmbStorageService (Streaming + SHA-256 + NTFS ReadOnly)
```

---

## 5. Estructura del Repositorio

```text
Solution.SGD-RC/
├── src/
│   ├── Core/
│   │   ├── SGD-RC.Domain/              # Entidades, Agregados, ValueObjects, Result, Contratos
│   │   └── SGD-RC.Application/         # CQRS, Vertical Slices, Behaviors, Validadores
│   ├── Infrastructure/
│   │   └── SGD-RC.Infrastructure/      # EF Core 10, Dapper, Outbox, HybridCache, SMB, AD/JWT
│   ├── Shared/
│   │   └── SGD-RC.Shared/              # Contratos DTO, Validadores compartidos y Constantes
│   └── Presentation/
│       ├── SGD-RC.Api/                 # Host Minimal API, ProblemDetails, OpenAPI, Rate Limiting
│       └── SGD-RC.Client.Web/          # Host Blazor WebAssembly PWA (Offline/Online)
└── tests/
    ├── SGD-RC.Domain.UnitTests/        # Reglas de negocio, Check-Out/In, Versionado
    ├── SGD-RC.Application.UnitTests/   # Handlers y FluentValidation
    ├── SGD-RC.ArchitectureTests/       # Reglas de dependencia entre capas (NetArchTest)
    └── SGD-RC.IntegrationTests/        # Pruebas End-to-End de API y persistencia
```

---

## 6. Seguridad e Integridad Documental

1. **Autenticación Única (SSO):** Validación contra Active Directory institucional (`@esap.edu.co`) y emisión de tokens JWT con claims de rol y territorial.
2. **Aislamiento NTFS / SMB:** Permisos NTFS restringidos exclusivamente a la cuenta de servicio `ESAP\svc_sgdrc_app`, protección contra *Path Traversal* y escritura atómica (`.tmp` -> `File.Move`).
3. **Inmutabilidad Física y Lógica:** Atributo `ReadOnly` en sistema de archivos tras la carga, verificación de hash SHA-256 en cada lectura y auditoría en segundo plano (`BackgroundService`).
4. **Auditoría Inalterable:** Registro *append-only* en `AuditoriaPistas` con usuario AD, dirección IP, marca de tiempo UTC y detalle JSON.

---

## 7. Roles y Control de Acceso (RBAC)

| Rol | Alcance | Capacidades Principales |
| :--- | :--- | :--- |
| **Docente / Contratista** | Programas asignados (vigencia contractual) | Carga inicial, Check-Out/Check-In y subsanación de evidencias. |
| **Coordinador Territorial** | Dirección Territorial asignada | Revisión, aprobación intermedia, devolución con observaciones y seguimiento regional. |
| **Líder de Entornos Virtuales** | Nacional (Sede Central + 16 Territoriales) | Aval técnico-pedagógico (Virtual/Distancia), parametrización de flujos y asignación de contratistas. |
| **Administrador Documental** | Nacional | Parametrización TRD, liberación administrativa de bloqueos, cierre electrónico FUID y auditoría. |
| **Administrador TI** | Infraestructura | Monitoreo técnico, integración Active Directory, cuenta gMSA y respaldos SMB (sin acceso funcional a expedientes). |

---

## 8. Requisitos Previos e Instalación

### Requisitos
* **.NET 10 SDK** (`10.0.100` o superior)
* **SQL Server 2022+** o **PostgreSQL 16+**
* Recurso compartido **SMB** con permisos NTFS configurados para la cuenta de servicio
* Acceso LDAP / Active Directory institucional

### Ejecución Local

```bash
# 1. Clonar el repositorio y restaurar dependencias
dotnet restore Solution.SGD-RC/Solution.SGD-RC.sln

# 2. Compilar toda la solución
dotnet build Solution.SGD-RC/Solution.SGD-RC.sln --configuration Release

# 3. Aplicar migraciones de base de datos
dotnet ef database update \
  --project src/Infrastructure/SGD-RC.Infrastructure \
  --startup-project src/Presentation/SGD-RC.Api

# 4. Ejecutar la API RESTful
dotnet run --project src/Presentation/SGD-RC.Api

# 5. Ejecutar el cliente Blazor WebAssembly PWA
dotnet run --project src/Presentation/SGD-RC.Client.Web
```

### Variables de Configuración Clave (`appsettings.json`)

```json
{
  "ConnectionStrings": {
    "WriteDb": "Server=localhost;Database=SGDRC_ESAP;Trusted_Connection=True;TrustServerCertificate=True;",
    "ReadDb": "Server=localhost;Database=SGDRC_ESAP;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "SmbStorage": {
    "RootPath": "\\\\servidor-esap\\SGDRC_Repositorio$"
  },
  "Jwt": {
    "Issuer": "SGDRC-ESAP",
    "Audience": "SGDRC-ESAP-Clients",
    "ExpirationMinutes": 60
  }
}
```

---

## 9. Pruebas Automatizadas

```bash
# Ejecutar toda la suite de pruebas (Unitarias, Arquitectura e Integración)
dotnet test Solution.SGD-RC/Solution.SGD-RC.sln --verbosity normal
```

---

## 10. Autoría

* **Entidad Beneficiaria:** Escuela Superior de Administración Pública (ESAP) – Subdirección de Entornos Virtuales