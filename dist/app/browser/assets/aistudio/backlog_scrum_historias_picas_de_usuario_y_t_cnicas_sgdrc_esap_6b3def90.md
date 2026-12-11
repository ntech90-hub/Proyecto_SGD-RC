# BACKLOG ÁGIL SCRUM: ÉPICAS, HISTORIAS DE USUARIO E HISTORIAS TÉCNICAS
## Proyecto: Sistema de Gestión Documental de Registros Calificados (SGDRC — ESAP)

**Marco Metodológico:** Scrum (Sprints de 2 semanas / 10 días hábiles — Planificación a 5 Sprints).  
**Stack:** .NET 10 (CQRS + Web API), Blazor WebAssembly PWA + MudBlazor 8, SQL Server 2022, Disco de Red SMB/UNC.

---

## 1. Definición de Terminado (Definition of Done — DoD)
Una historia se considera **Terminada (Done)** únicamente cuando cumple la totalidad de los siguientes criterios:
1. Código implementado respetando Clean Architecture + CQRS (`SGDRC.Domain`, `SGDRC.Application`, `SGDRC.Infrastructure`, `SGDRC.Api`, `SGDRC.Client.Pwa`).
2. Pruebas unitarias de reglas de dominio (TRD, máquina de estados, validaciones) aprobadas con cobertura ≥ 80%.
3. Escritura y lectura verificadas contra el recurso compartido de red (SMB/UNC) con validación `SHA-256`.
4. Toda mutación de estado registra su evento correspondiente en la bitácora inmutable `aud.AuditLogEntries`.
5. Interfaz construida con componentes nativos de **MudBlazor 8** bajo la guía de estilo institucional ESAP (`#002E6D`, `#0F62AC`, `#EDF0F2`), probada en escritorio y móvil/PWA.

---

## 2. Tablero de Control Scrum y Hoja de Ruta (5 Sprints)

| Sprint | Objetivo del Sprint | Historias Comprometidas | Entregable Verificable |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Cimientos CQRS, Seguridad RBAC y Parametrización TRD | `HT-01`, `HT-02`, `HT-03`, `HU-01`, `HU-02` | Solución .NET 10 compilando, BD desplegada con trigger de auditoría, árbol TRD y RBAC operativos. |
| **Sprint 2** | Repositorio en Disco de Red SMB, Versionamiento y Bloqueo | `HT-04`, `HU-03`, `HU-04`, `HU-05` | Carga en *streaming* (hasta 250 MB) hacia NAS con nomenclatura TRD, `SHA-256` y `Check-out`/`Check-in`. |
| **Sprint 3** | Flujo Multietapa de Revisión y Auditoría Criptográfica | `HT-05`, `HU-06`, `HU-07`, `HU-08` | Bandeja de revisión, devoluciones con observaciones, aprobación final `v1.0` y línea de tiempo auditada. |
| **Sprint 4** | Tablero Ejecutivo Tricapa, Semáforo y Mapa Territorial | `HT-06`, `HU-09`, `HU-10`, `HU-11` | Dashboard (*Registro Calificado*, *Acreditación*, *Autoevaluación*), 9 factores y mapa de Colombia. |
| **Sprint 5** | Contratistas CPS, Migración de Legado y Cierre FUID | `HT-07`, `HU-12`, `HU-13`, `HU-14` | Control de vigencia CPS, saneamiento de legado, generación de FUID `.xlsx` y auditoría nocturna NAS. |

---

## 3. Catálogo de Épicas

* **EP-01 — Gobernanza Archivística (TRD) y Control de Acceso Institucional (RBAC):** Parametrización de la estructura TRD de la ESAP, catálogos maestros de programas/expedientes y seguridad por rol y territorial.
* **EP-02 — Repositorio Documental en Disco de Red, Nomenclatura y Versionamiento:** Almacenamiento físico seguro en UNC/SMB, nombramiento automático conforme a la Ley 594 de 2000, control de versiones y bloqueo exclusivo.
* **EP-03 — Flujo de Revisión Multietapa y Auditoría Inalterable (Borrador → Aprobación):** Orquestación de aprobaciones y devoluciones con trazabilidad criptográfica encadenada (`Hash-Chain SHA-256`).
* **EP-04 — Analítica Ejecutiva, Seguimiento Territorial, Contratistas y Cierre FUID:** Tableros gerenciales MEN/CNA, mapa territorial, control contractual CPS, saneamiento de legado y cierre formal de expedientes.

---

## 4. Historias de Usuario (HU)

### EP-01: Gobernanza Archivística (TRD) y Seguridad

#### **HU-01: Parametrización de Series, Subseries y Tipos Documentales TRD**
* **Como** Administrador Documental,  
* **Quiero** crear y gestionar Series, Subseries (`10.01` a `10.05`), Tipos Documentales, tiempos de retención, disposición final, extensiones permitidas y pesos de factores de calidad (`F1`–`F9`),  
* **Para** asegurar que toda la producción documental cumpla con la TRD convalidada de la ESAP.  
* **Criterios de Aceptación:**
  * Visualización en árbol jerárquico mediante `MudTreeView`.
  * Validación de códigos únicos por serie y subserie.
  * Previsualización dinámica de la ruta de red y nombre de archivo oficial generado.
  * Registro de cambios paramétricos en auditoría.

#### **HU-02: Gestión de Roles y Alcance Territorial (RBAC + ABAC)**
* **Como** Administrador TI,  
* **Quiero** asignar roles institucionales (`Docente / Contratista`, `Coordinador Territorial`, `Líder Entornos Virtuales`, `Administrador Documental`, `Administrador TI`) asociados a una territorial específica o alcance nacional,  
* **Para** restringir la visualización y aprobación de expedientes según la competencia orgánica de cada usuario.  
* **Criterios de Aceptación:**
  * Matriz visual de permisos en MudBlazor (`MudDataGrid`).
  * Un usuario con alcance `Territorial` solo puede consultar y revisar expedientes de su territorial asignada.
  * Un usuario con alcance `Asignado` solo puede editar documentos de programas donde tenga asignación vigente.

#### **HU-03: Gestión de Programas Académicos (SNIES) y Apertura de Expedientes**
* **Como** Coordinador Territorial o Líder Académico,  
* **Quiero** registrar programas académicos con su código SNIES, nivel, modalidad, resolución MEN, fecha de vencimiento y abrir expedientes por tipo de trámite (`Registro nuevo`, `Renovación`, `Modificación`, `Autoevaluación`),  
* **Para** centralizar la estructura de carpetas y evidencias requeridas ante el Nuevo SACES.  
* **Criterios de Aceptación:**
  * Validación de código SNIES único.
  * Al abrir un expediente, el sistema inicializa automáticamente la estructura base de carpetas en el disco de red SMB.
  * Cálculo automático de días restantes hasta la fecha de vencimiento del Registro Calificado.

---

### EP-02: Repositorio Documental en Disco de Red y Versionamiento

#### **HU-04: Carga de Documento Borrador (`v0.1`) en Disco Duro de Red con Nomenclatura TRD**
* **Como** Docente o Contratista,  
* **Quiero** subir un archivo (`.pdf`, `.docx`, `.xlsx` hasta 250 MB) seleccionando el expediente, subserie y tipo documental TRD,  
* **Para** que el sistema lo renombre automáticamente bajo la norma archivística y lo guarde de forma íntegra en el disco duro de red institucional.  
* **Criterios de Aceptación:**
  * Rechazo inmediato si la extensión del archivo no está autorizada en la subserie TRD seleccionada.
  * Carga en *streaming* con barra de progreso en MudBlazor (`MudProgressLinear`).
  * Creación automática del archivo `{Territorial}_{SNIES}_{Serie}_{Subserie}_{TipoDoc}_{Año}_v0.1.{ext}` en la ruta UNC correspondiente.
  * Cálculo y almacenamiento del hash `SHA-256` y registro del evento `CREACION_BORRADOR` en la bitácora.

#### **HU-05: Bloqueo Exclusivo (`Check-out` / `Check-in`) y Carga de Iteraciones Menores (`v0.x`)**
* **Como** Autor de un documento en estado `Borrador` o `Devuelto`,  
* **Quiero** bloquear el documento (`Check-out`) mientras realizo ajustes y subir una nueva versión menor (`v0.2`, `v0.3`...) al hacer `Check-in`,  
* **Para** evitar que dos usuarios modifiquen simultáneamente el mismo documento y conservar el historial de borradores.  
* **Criterios de Aceptación:**
  * Mientras `IsCheckedOut = true`, otros usuarios ven el icono de candado con el nombre del usuario que bloqueó el archivo y no pueden subir versiones.
  * Si el bloqueo supera las 24 horas, expira automáticamente o puede ser liberado por el `Administrador Documental` dejando registro en auditoría.
  * Cada `Check-in` conserva el archivo anterior en disco y crea el nuevo archivo `v0.{n+1}` con su propio `SHA-256`.

---

### EP-03: Flujo de Revisión Multietapa y Auditoría Inalterable

#### **HU-06: Envío de Borrador a Bandeja de Revisión**
* **Como** Docente o Contratista,  
* **Quiero** enviar un documento en estado `Borrador` o `Devuelto` a revisión formal,  
* **Para** notificar al Coordinador Territorial y al equipo técnico que la evidencia está lista para evaluación.  
* **Criterios de Aceptación:**
  * Impide el envío si el documento tiene un `Check-out` activo sin cerrar.
  * Cambia el estado a `EnRevision` y lo hace visible inmediatamente en la *Bandeja de Revisión*.
  * Registra `ENVIO_REVISION` en la auditoría con IP, usuario y hash de la versión enviada.

#### **HU-07: Revisión Multietapa, Aval Técnico y Devolución con Observaciones**
* **Como** Coordinador Territorial o Líder de Entornos Virtuales,  
* **Quiero** previsualizar los documentos pendientes en mi bandeja, otorgar aval técnico/territorial o devolver el documento con observaciones detalladas,  
* **Para** garantizar la calidad académica y técnica antes de la aprobación documental final.  
* **Criterios de Aceptación:**
  * Vista dividida en `MudDialog` con metadatos TRD, historial de versiones y panel de decisión.
  * Al seleccionar *Devolver*, el campo de observaciones es obligatorio (mínimo 15 caracteres).
  * La devolución cambia el estado a `Devuelto`, asocia el comentario a la versión revisada y registra `DEVOLUCION` en auditoría.
  * El aval técnico o territorial avanza el estado (`RevisionTerritorial` → `AvalTecnico` → `ArchivoCentral`) registrando el evento auditado.

#### **HU-08: Aprobación Final y Sellado de Versión Oficial (`v1.0`)**
* **Como** Administrador Documental,  
* **Quiero** aprobar definitivamente un documento que cuenta con los avales requeridos,  
* **Para** promoverlo a versión mayor oficial (`v1.0`, `v2.0`...), sellar su inmutabilidad en el repositorio TRD y habilitarlo para radicación SACES.  
* **Criterios de Aceptación:**
  * Solo usuarios con permiso `CanApprove = true` pueden ejecutar esta acción.
  * El sistema genera en el disco de red el archivo oficial con sufijo `_v1.0.{ext}` (o siguiente versión mayor), verifica su `SHA-256` y bloquea ediciones directas.
  * Registra `APROBACION` en la bitácora encadenada.

#### **HU-09: Consulta de Línea de Tiempo Auditada (Borrador → Aprobación) y Verificación de Cadena**
* **Como** Auditor Interno o Administrador Documental,  
* **Quiero** visualizar la trazabilidad cronológica completa de un documento desde su creación como borrador hasta su aprobación final y ejecutar una verificación criptográfica de la cadena de auditoría y del archivo en red,  
* **Para** demostrar integridad, autenticidad y no repudio ante auditorías del MEN o AGN.  
* **Criterios de Aceptación:**
  * Componente `MudTimeline` mostrando cada transición, actor, rol, IP, versión (`v0.1` → `v1.0`) y huella `SHA-256`.
  * Botón *Verificar Integridad* que valida en tiempo real: (1) la cadena `PreviousEntryHash -> EntryHash` en SQL Server y (2) el hash `SHA-256` físico del archivo en el disco de red.
  * Exportación del certificado de auditoría a PDF/CSV.

---

### EP-04: Analítica Ejecutiva, Mapa Territorial, Contratistas y Cierre FUID

#### **HU-10: Tablero Ejecutivo Tricapa y Semáforo de Vencimientos**
* **Como** Directivo de la SNA / SNSA o Coordinador Territorial,  
* **Quiero** visualizar el tablero ejecutivo con selector de proceso (*Registro Calificado*, *Acreditación*, *Autoevaluación*), filtro por territorial, avance ponderado de los 9 factores de calidad y semáforo de vencimientos,  
* **Para** tomar decisiones preventivas sobre renovaciones y trámites ante el MEN.  
* **Criterios de Aceptación:**
  * Tarjetas KPI superiores con conteos dinámicos y barra de progreso ponderada según los pesos de `F1` a `F9`.
  * Modal interactivo de semáforo clasificando programas en *En tiempo* (> 18 meses), *Preventivo* (6–18 meses) y *Crítico* (< 6 meses).
  * Calendario institucional con hitos de vencimiento y visitas de pares.

#### **HU-11: Mapa Territorial Interactivo de Colombia**
* **Como** Directivo Nacional,  
* **Quiero** explorar un mapa interactivo de Colombia por departamentos y sedes territoriales de la ESAP,  
* **Para** inspeccionar el estado de programas, expedientes activos y alertas de vencimiento por región.  
* **Criterios de Aceptación:**
  * Integración limpia del GeoJSON de departamentos (`colombia-departments.json`) encapsulado en un componente Blazor.
  * Al hacer clic en un departamento/territorial, se despliega el panel lateral con sus programas SNIES y el botón de acceso directo a sus expedientes.

#### **HU-12: Control de Contratistas CPS y Caducidad Automática de Accesos**
* **Como** Coordinador Territorial,  
* **Quiero** registrar y consultar los contratos CPS vinculados a cada programa académico,  
* **Para** supervisar los entregables asignados y garantizar que al finalizar el contrato se revoquen automáticamente los permisos de edición.  
* **Criterios de Aceptación:**
  * Listado con número de contrato (`CPS-2026-XXXX`), contratista, programa, territorial, fecha fin y estado (`Vigente` / `Vencido`).
  * El *Pipeline* de comandos CQRS bloquea automáticamente cualquier carga o `Check-out` si el contratista no posee un contrato vigente sobre el programa.

#### **HU-13: Bandeja de Migración y Saneamiento de Legado**
* **Como** Administrador Documental,  
* **Quiero** importar archivos históricos no clasificados desde carpetas de legado, asignarles expediente, subserie y tipo documental TRD, y migrarlos al repositorio oficial,  
* **Para** normalizar el archivo histórico de la ESAP sin perder trazabilidad.  
* **Criterios de Aceptación:**
  * Vista de archivos pendientes de clasificación con vista previa de metadatos.
  * Al confirmar la clasificación, el sistema mueve/copia el archivo hacia la ruta TRD oficial, calcula su `SHA-256` y registra el evento `MIGRACION_LEGADO` en auditoría.

#### **HU-14: Cierre de Expediente e Índice Electrónico (FUID)**
* **Como** Administrador Documental,  
* **Quiero** cerrar un expediente cuyos documentos obligatorios estén en estado `Aprobado` y generar automáticamente el Formato Único de Inventario Documental (FUID) e Índice Electrónico firmado,  
* **Para** formalizar el cierre administrativo y habilitar el cómputo de retención documental.  
* **Criterios de Aceptación:**
  * Bloquea el cierre si existen documentos en estado `Borrador`, `EnRevision` o `Devuelto`.
  * Genera el archivo FUID `.xlsx` en la raíz del expediente en el disco de red y sella todos los documentos en estado `CerradoFuid` (solo lectura permanente).

---

## 5. Historias Técnicas (HT)

* **HT-01 — Scaffolding de Solución .NET 10 Clean Architecture + CQRS:**
  * Configurar `SGDRC.ESAP.slnx` con 5 proyectos (`Domain`, `Application`, `Infrastructure`, `Api`, `Client.Pwa`), `MediatR`, `FluentValidation` y `ProblemDetails` RFC 7807.
* **HT-02 — Implementación de `NetworkShareStorageService` (SMB/UNC + Streaming SHA-256):**
  * Desarrollar el servicio de almacenamiento en disco de red con escritura atómica `.tmp` → `File.Move`, validación contra *Path Traversal*, creación automática de directorios TRD y verificación post-escritura `SHA-256`.
* **HT-03 — Persistencia EF Core 10, Modelo Optimizado y Trigger `Append-Only`:**
  * Implementar `SgdrcDbContext`, configuraciones Fluent API, migraciones iniciales, seed de datos maestros (Territoriales, Roles, Series/Subseries `10.01`–`10.05`, Factores `F1`–`F9`), trigger SQL `TR_AuditLog_PreventTampering` y encadenamiento criptográfico `Hash-Chain`.
* **HT-04 — Pipeline de Autorización RBAC + Alcance Territorial y Vigencia CPS:**
  * Implementar `AuthorizationBehavior` en MediatR que evalúe el rol del usuario, su `TerritorialId` y la vigencia de su contrato `ContractorAssignments` antes de ejecutar cualquier comando.
* **HT-05 — Configuración Blazor WebAssembly PWA + MudBlazor 8 (Tema ESAP):**
  * Configurar `MudBlazor` con la paleta institucional ESAP (`#002E6D`, `#0F62AC`, `#146499`, `#EDF0F2`), `MainLayout` responsivo con menú lateral de 10 módulos, `manifest.webmanifest` y `service-worker.published.js` para soporte PWA offline.
* **HT-06 — Interoperabilidad JS para Mapa GeoJSON de Colombia:**
  * Encapsular `colombia-departments.json` en un módulo ES6 (`wwwroot/js/colombiaMap.js`) invocado vía `IJSRuntime` desde el componente `TerritorialMap.razor` de MudBlazor.
* **HT-07 — Servicio en Segundo Plano (`BackgroundService`) de Auditoría Nocturna de Integridad:**
  * Implementar un `HostedService` que se ejecute diariamente a las `02:00 AM` para contrastar el `ActiveSha256Hash` de SQL Server contra los archivos físicos del disco de red, registrando eventos `INTEGRIDAD_SHA256` o alertas de corrupción.