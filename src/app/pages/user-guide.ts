import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SgdrcStore } from '../services/sgdrc-store';

import { PageHeader } from '../components/page-header';

type GuideSection = 'intro' | 'roles' | 'modulos' | 'saces' | 'faq' | 'arquitectura';

const POSTGRES_MIGRATION_SNIPPET = `-- Fragmento DDL PostgreSQL 16+ (/database/001_initial_schema_postgresql.sql)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS sec;
CREATE SCHEMA IF NOT EXISTS trd;
CREATE SCHEMA IF NOT EXISTS doc;
CREATE SCHEMA IF NOT EXISTS aud;

-- Ejemplo de columna generada y regla append-only en auditoría:
-- official_filename VARCHAR(255) NOT NULL UNIQUE
-- version_tag GENERATED ALWAYS AS ('v' || major_version || '.' || minor_version) STORED
-- CREATE TRIGGER trg_audit_log_prevent_tampering BEFORE UPDATE OR DELETE ON aud.audit_log_entries ...`;

@Component({
  selector: 'app-user-guide-page',
  imports: [MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Guía completa de usuario y referencia técnica">
      <app-page-header
        eyebrow="Manual Operativo Oficial SGDRC — ESAP"
        title="Guía de uso y documentación técnica"
        description="Instrucciones paso a paso para usuarios institucionales, flujos SACES (FV-PT-019), política TRD (EI-MA-001) y arquitectura .NET 10 + PostgreSQL."
      >
        <button actions class="secondary-action" type="button" (click)="downloadGuideSummary()">
          <mat-icon class="mat-ico">download</mat-icon>
          Descargar resumen SQL
        </button>
      </app-page-header>

      <div class="tabs flex-wrap">
        <button type="button" [class.active]="section() === 'intro'" (click)="section.set('intro')">
          1. Marco normativo e inicio
        </button>
        <button type="button" [class.active]="section() === 'roles'" (click)="section.set('roles')">
          2. Roles RBAC y CPS
        </button>
        <button type="button" [class.active]="section() === 'modulos'" (click)="section.set('modulos')">
          3. Guía de los 10 módulos
        </button>
        <button type="button" [class.active]="section() === 'saces'" (click)="section.set('saces')">
          4. Procedimiento SACES FV-PT-019
        </button>
        <button type="button" [class.active]="section() === 'faq'" (click)="section.set('faq')">
          5. Errores frecuentes
        </button>
        <button type="button" [class.active]="section() === 'arquitectura'" (click)="section.set('arquitectura')">
          6. Backend .NET 10 y PostgreSQL
        </button>
      </div>

      @if (section() === 'intro') {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <article class="panel p-6 lg:col-span-2 flex flex-col gap-4 text-sm text-slate-700 leading-relaxed">
            <div>
              <span class="badge badge-blue">Propósito Institucional</span>
              <h2 class="text-lg font-black text-sky-950 mt-2">¿Qué es el SGDRC — ESAP?</h2>
              <p class="mt-1">
                El <strong>Sistema de Gestión Documental de Registros Calificados (SGDRC)</strong> centraliza la producción,
                revisión colaborativa, aprobación técnica, custodia inmutable y cierre electrónico de los expedientes
                académicos de la <strong>Escuela Superior de Administración Pública (ESAP)</strong> en su Sede Central y
                16 Direcciones Territoriales.
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <strong class="block text-sky-900 text-xs uppercase">Ley 594 de 2000 & Acuerdo 042 de 2002</strong>
                <p class="text-xs text-slate-600 mt-1">
                  Exige la organización por series documentales (Serie 10: Registros Calificados), foliación consecutiva,
                  índice electrónico y cierre mediante Formato Único de Inventario Documental (FUID).
                </p>
              </div>
              <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <strong class="block text-sky-900 text-xs uppercase">Decreto 1330 de 2019 (MEN)</strong>
                <p class="text-xs text-slate-600 mt-1">
                  Organiza las evidencias en las 9 condiciones de calidad del programa e institucionales, trazando la
                  vigencia de resoluciones (7 años) y la ruta de renovación o modificación.
                </p>
              </div>
              <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <strong class="block text-sky-900 text-xs uppercase">Manual Documental EI-MA-001</strong>
                <p class="text-xs text-slate-600 mt-1">
                  Establece la estructura de carpetas institucionales, códigos de dependencia (<span class="mono">12_100</span> a <span class="mono">12_100_16</span>),
                  retención de 5 años en gestión y 10 en archivo central con Conservación Total.
                </p>
              </div>
              <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <strong class="block text-sky-900 text-xs uppercase">Procedimiento SACES FV-PT-019</strong>
                <p class="text-xs text-slate-600 mt-1">
                  Regula los trámites de Creación (17 pasos), Modificación (11 pasos) y Suspensión/Cancelación (7 pasos + Plan de Contingencia) ante el MEN.
                </p>
              </div>
            </div>

            <div class="path-preview">
              <small>Regla obligatoria de nomenclatura TRD al cargar cualquier documento</small>
              <code class="mono">{{ '{CodTerr}_{SNIES}_{Serie}_{SubserieSinPunto}_{TipoDoc}_{Año}_v{Mayor}.{Menor}.{ext}' }}</code>
              <p class="text-xs text-slate-600 mt-2">
                Ejemplo real: <strong class="mono">01_19790_10_1001_01_2026_v0.4.pdf</strong> (Sede Central 01 · SNIES 19790 · Serie 10 · Subserie 10.01 · Tipo 01 · Año 2026 · Borrador v0.4).
              </p>
            </div>
          </article>

          <aside class="panel p-6 flex flex-col gap-3">
            <h2 class="text-sm font-black text-sky-950">Acceso rápido inicial</h2>
            <p class="text-xs text-slate-600">
              Para pruebas funcionales dentro de la aplicación puedes autenticarte con las credenciales de demostración y
              alternar entre los 5 perfiles RBAC desde el menú de usuario en la esquina superior derecha.
            </p>
            <div class="p-3 rounded border border-sky-200 bg-sky-50 text-xs">
              <strong class="block text-sky-950">Credenciales demo:</strong>
              <span class="mono block mt-1">Usuario: ricardo grzon bello</span>
              <span class="mono block">Clave: ricardo grzon bello</span>
            </div>
            <button type="button" class="primary-action w-full mt-2" (click)="store.navigate('documentos')">
              <mat-icon class="mat-ico">upload_file</mat-icon>
              Ir a cargar un documento
            </button>
            <button type="button" class="secondary-action w-full" (click)="store.navigate('revision')">
              <mat-icon class="mat-ico">fact_check</mat-icon>
              Ir a bandeja de revisión
            </button>
          </aside>
        </div>
      } @else if (section() === 'roles') {
        <article class="panel p-6 flex flex-col gap-4">
          <div>
            <span class="badge badge-blue">Control de Acceso Basado en Roles (RBAC)</span>
            <h2 class="text-lg font-black text-sky-950 mt-2">Perfiles institucionales y alcance de permisos</h2>
            <p class="text-xs text-slate-600 mt-1">
              Cambia de rol en vivo desde el selector ubicado en la barra superior derecha para validar cómo cambian las acciones permitidas (por ejemplo, bloqueo de botones de aprobación en rol Docente/Contratista).
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div class="p-4 rounded-lg border border-slate-200">
              <span class="badge badge-green mb-2">Administrador Documental</span>
              <h3 class="font-black text-slate-800 text-sm">Archivo Central / Calidad Nacional</h3>
              <p class="text-slate-600 mt-1">Alcance nacional. Puede crear programas, abrir expedientes, aprobar documentos a <strong>v1.0</strong>, administrar la TRD y ejecutar el cierre electrónico FUID.</p>
            </div>
            <div class="p-4 rounded-lg border border-slate-200">
              <span class="badge badge-blue mb-2">Coordinador Territorial</span>
              <h3 class="font-black text-slate-800 text-sm">Dirección Territorial (Ej. Antioquia, Tolima)</h3>
              <p class="text-slate-600 mt-1">Alcance restringido a su código territorial. Revisa borradores regionales, agrega observaciones y emite el aval territorial o devuelve con mínimo 15 caracteres.</p>
            </div>
            <div class="p-4 rounded-lg border border-slate-200">
              <span class="badge badge-blue mb-2">Líder Entornos Virtuales</span>
              <h3 class="font-black text-slate-800 text-sm">Modalidades Virtual y A Distancia</h3>
              <p class="text-slate-600 mt-1">Alcance nacional para condiciones de medios educativos, LMS Moodle y recursos tecnológicos. Emite aval técnico previo a Archivo Central.</p>
            </div>
            <div class="p-4 rounded-lg border border-slate-200">
              <span class="badge badge-orange mb-2">Docente / Contratista CPS</span>
              <h3 class="font-black text-slate-800 text-sm">Autor de contenidos y evidencias</h3>
              <p class="text-slate-600 mt-1">Solo opera sobre programas asignados mientras su contrato CPS esté vigente. Carga borradores <strong>v0.x</strong>, ejecuta Check-out/Check-in y responde devoluciones. No puede aprobar v1.0 ni cerrar FUID.</p>
            </div>
            <div class="p-4 rounded-lg border border-slate-200 md:col-span-2">
              <span class="badge badge-gray mb-2">Administrador TI</span>
              <h3 class="font-black text-slate-800 text-sm">Infraestructura, Custodia SMB y Auditoría</h3>
              <p class="text-slate-600 mt-1">Administra la integridad de los binarios SMB, dispara verificaciones manuales de la cadena SHA-256, consulta metadatos de auditoría y parametriza tipos documentales sin intervenir en avales académicos.</p>
            </div>
          </div>
        </article>
      } @else if (section() === 'modulos') {
        <article class="panel p-6 flex flex-col gap-4">
          <div>
            <span class="badge badge-blue">Recorrido Operativo Completo</span>
            <h2 class="text-lg font-black text-sky-950 mt-2">Guía paso a paso de los 10 módulos del sistema</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            @for (mod of moduleGuides; track mod.title) {
              <div class="p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2">
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <strong class="text-sm text-sky-950">{{ mod.title }}</strong>
                    <span class="badge badge-blue">{{ mod.tag }}</span>
                  </div>
                  <p class="text-slate-600 mt-1.5 leading-relaxed">{{ mod.steps }}</p>
                </div>
                <button type="button" class="link-button text-left" (click)="store.navigate(mod.page)">
                  Abrir módulo →
                </button>
              </div>
            }
          </div>
        </article>
      } @else if (section() === 'saces') {
        <article class="panel p-6 flex flex-col gap-4">
          <div>
            <span class="badge badge-blue">Procedimiento Institucional FV-PT-019</span>
            <h2 class="text-lg font-black text-sky-950 mt-2">Flujos ante el Sistema SACES del MEN y Formatos Obligatorios</h2>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
            <div class="p-4 rounded-lg border border-slate-200">
              <strong class="block text-sm text-sky-900 mb-2">1. Creación de Programa (17 pasos)</strong>
              <ol class="list-decimal pl-4 flex flex-col gap-1 text-slate-600">
                <li>Estudio de pertinencia y viabilidad financiera territorial.</li>
                <li>Aprobación de Consejo Académico y Superior (Acuerdo).</li>
                <li>Consolidación de Documento Maestro (Subserie 10.01 y 10.02).</li>
                <li>Validación de condiciones institucionales previas en sede.</li>
                <li>Aval técnico de Entornos Virtuales / GGPA y Archivo Central.</li>
                <li>Cargue en SACES MEN, visita de pares y registro de Resolución.</li>
              </ol>
            </div>
            <div class="p-4 rounded-lg border border-slate-200">
              <strong class="block text-sm text-sky-900 mb-2">2. Modificación (11 pasos)</strong>
              <ol class="list-decimal pl-4 flex flex-col gap-1 text-slate-600">
                <li>Identificación de cambio sustancial (créditos, lugar, modalidad).</li>
                <li>Justificación curricular y soporte financiero (FV-FO-040).</li>
                <li>Aprobación de Comité Curricular y Consejo Académico.</li>
                <li>Actualización del expediente en SGDRC bajo Subserie 10.03.</li>
                <li>Radicación de modificación en SACES y seguimiento MEN.</li>
              </ol>
            </div>
            <div class="p-4 rounded-lg border border-slate-200">
              <strong class="block text-sm text-sky-900 mb-2">3. Suspensión / Cancelación (7 pasos)</strong>
              <ol class="list-decimal pl-4 flex flex-col gap-1 text-slate-600">
                <li>Justificación técnica de inviabilidad o cierre de cohorte.</li>
                <li>Formulación obligatoria del <strong>Plan de Contingencia</strong> para estudiantes activos.</li>
                <li>Aprobación de Dirección Nacional y Consejo Académico.</li>
                <li>Notificación formal en SACES y cierre electrónico FUID (10.04).</li>
              </ol>
            </div>
          </div>

          <div class="p-4 rounded-lg border border-sky-200 bg-sky-50 text-xs">
            <strong class="block text-sky-950 mb-1">Formatos institucionales de referencia (FV-PT-019)</strong>
            <p class="text-slate-700">
              <span class="mono font-bold">FV-FO-040</span> (Presentación de condiciones) ·
              <span class="mono font-bold">FV-FO-027</span> (Autoevaluación y seguimiento) ·
              <span class="mono font-bold">FV-GU-004</span> (Guía de documento maestro) ·
              <span class="mono font-bold">FV-MO-001</span> (Modelo de monitoreo de calidad).
            </p>
          </div>
        </article>
      } @else if (section() === 'faq') {
        <article class="panel p-6 flex flex-col gap-3 text-xs">
          <h2 class="text-lg font-black text-sky-950">Preguntas frecuentes y resolución de bloqueos</h2>
          <div class="p-4 rounded border border-slate-200">
            <strong class="text-sm text-slate-800 block">¿Por qué no me deja cerrar el expediente con el botón «Cerrar expediente FUID»?</strong>
            <p class="text-slate-600 mt-1">La Ley 594 de 2000 y la regla de negocio impiden el cierre FUID mientras exista al menos un documento en estado Borrador, En revisión o Devuelto. Todos los folios deben haber sido promovidos a <strong>v1.0 (Aprobado)</strong>.</p>
          </div>
          <div class="p-4 rounded border border-slate-200">
            <strong class="text-sm text-slate-800 block">¿Por qué aparece el botón «Enviar a revisión» deshabilitado en un documento?</strong>
            <p class="text-slate-600 mt-1">El archivo tiene un bloqueo <strong>Check-out</strong> activo. El usuario que lo bloqueó (o un Administrador Documental) debe ejecutar primero <strong>Check-in</strong> haciendo clic en el icono de candado para liberar la edición.</p>
          </div>
          <div class="p-4 rounded border border-slate-200">
            <strong class="text-sm text-slate-800 block">¿Qué ocurre si un contratista CPS supera la fecha de terminación de su contrato?</strong>
            <p class="text-slate-600 mt-1">El middleware RBAC revoca automáticamente su capacidad de carga y edición sobre expedientes (<span class="mono">HTTP 403 Forbidden</span> en el backend .NET 10), conservando íntegra la autoría de sus versiones históricas.</p>
          </div>
          <div class="p-4 rounded border border-slate-200">
            <strong class="text-sm text-slate-800 block">¿Por qué no puedo devolver un documento en la Bandeja de Revisión?</strong>
            <p class="text-slate-600 mt-1">Toda devolución requiere una observación técnica motivada de al menos <strong>15 caracteres</strong> y contar con un rol aprobador activo (Coordinador Territorial, Líder Entornos Virtuales o Administrador Documental).</p>
          </div>
        </article>
      } @else {
        <article class="panel p-6 flex flex-col gap-4">
          <div>
            <span class="badge badge-blue">Entregables de Ingeniería Incluidos en el Repositorio</span>
            <h2 class="text-lg font-black text-sky-950 mt-2">Backend .NET 10 Core + Migración PostgreSQL 16+</h2>
            <p class="text-xs text-slate-600 mt-1">
              Además de la aplicación Angular, el espacio de trabajo incluye el código fuente completo de la API en .NET 10 y los scripts SQL idempotentes de migración y datos semilla para PostgreSQL.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
              <strong class="block text-sm text-sky-950 mb-1">Backend .NET 10 Core (<span class="mono">/backend/</span>)</strong>
              <ul class="list-disc pl-4 flex flex-col gap-1 text-slate-600 mt-2">
                <li><strong>SGDRC.Domain</strong>: Entidades, máquina de estados, generador de nomenclatura TRD y excepciones de dominio.</li>
                <li><strong>SGDRC.Application</strong>: Pipeline CQRS con validación de contratos CPS, cargas de hasta 250 MB, Check-out/Check-in, devolución >= 15 caracteres y cierre FUID.</li>
                <li><strong>SGDRC.Infrastructure</strong>: EF Core + Npgsql 10, almacenamiento atómico SMB (<span class="mono">.tmp</span> + <span class="mono">CryptoStream SHA-256</span>), cadena hash append-only y worker nocturno de integridad.</li>
                <li><strong>SGDRC.Api</strong>: Controladores REST, RFC 7807 <span class="mono">ProblemDetails</span> y límites Kestrel de 250 MB.</li>
              </ul>
            </div>

            <div class="p-4 rounded-lg border border-slate-200 bg-slate-50">
              <strong class="block text-sm text-sky-950 mb-1">Base de Datos PostgreSQL 16+ (<span class="mono">/database/</span>)</strong>
              <ul class="list-disc pl-4 flex flex-col gap-1 text-slate-600 mt-2">
                <li><strong>001_initial_schema_postgresql.sql</strong>: 4 esquemas (<span class="mono">sec, trd, doc, aud</span>), 14 tablas normalizadas, columnas generadas (<span class="mono">version_tag</span>), índices parciales e <span class="mono">INCLUDE</span>, y trigger <span class="mono">BEFORE UPDATE OR DELETE</span> que impide alterar la bitácora.</li>
                <li><strong>002_seed_data_postgresql.sql</strong>: Las 17 Territoriales ESAP (<span class="mono">01..17</span>), los 5 roles RBAC, Serie 10 con subseries <span class="mono">10.01–10.05</span>, 9 factores Decreto 1330, 16 programas SNIES y evento génesis SHA-256.</li>
              </ul>
            </div>
          </div>

          <div class="path-preview">
            <small>Vista previa de migración PostgreSQL (usa el botón superior «Descargar resumen SQL» o consulta /database/)</small>
            <pre class="mono text-[11px] overflow-x-auto text-sky-950 mt-1">{{ sqlPreview }}</pre>
          </div>
        </article>
      }
    </section>
  `,
})
/** Explica los módulos y flujos operativos disponibles en la aplicación. */
export class UserGuidePage {
  readonly store = inject(SgdrcStore);
  readonly section = signal<GuideSection>('intro');
  readonly sqlPreview = POSTGRES_MIGRATION_SNIPPET;

  readonly moduleGuides = [
    {
      title: '1. Tablero ejecutivo',
      tag: 'KPIs & Radar',
      page: 'dashboard' as const,
      steps: 'Alterna entre Registro Calificado, Acreditación CNA y Autoevaluación. Consulta calendarios mensuales, alertas por semáforo y el radar de 9 condiciones del Decreto 1330.',
    },
    {
      title: '2. Mapa territorial',
      tag: '17 Territoriales',
      page: 'territorios' as const,
      steps: 'Haz clic sobre cualquier departamento de Colombia o en la paleta inferior para inspeccionar su sede, equipo responsable y el Histórico de Registros Calificados con días restantes.',
    },
    {
      title: '3. Programas académicos',
      tag: 'SNIES',
      page: 'programas' as const,
      steps: 'Filtra el catálogo ESAP por nivel y modalidad, exporta a CSV, registra un nuevo programa o abre su ficha técnica con enlace directo al tablero de Acreditación CNA.',
    },
    {
      title: '4. Expedientes',
      tag: 'Serie 10 & FUID',
      page: 'expedientes' as const,
      steps: 'Abre expedientes por trámite (Renovación, Nuevo, Modificación), sigue el flujo de 5 etapas, genera el reporte FUID en CSV y ejecuta el cierre cuando el 100% de folios esté en v1.0.',
    },
    {
      title: '5. Documentos',
      tag: 'Check-out & Visor',
      page: 'documentos' as const,
      steps: 'Carga archivos PDF/DOCX/XLSX hasta 250 MB con cálculo SHA-256 automático y nomenclatura TRD. Usa el candado para Check-out/Check-in y abre el visor de 3 paneles para versionar.',
    },
    {
      title: '6. Bandeja de revisión',
      tag: 'Aval v1.0',
      page: 'revision' as const,
      steps: 'Revisa el documento en vista dividida. Los roles aprobadores pueden emitir aval definitivo (promoción a v1.0) o devolver exigiendo una observación de al menos 15 caracteres.',
    },
    {
      title: '7. Contratistas CPS',
      tag: 'Vigencias',
      page: 'contratistas' as const,
      steps: 'Administra asignaciones de contratistas por programa y territorial. Los contratos con fecha vencida quedan automáticamente marcados y bloqueados para carga.',
    },
    {
      title: '8. TRD y permisos',
      tag: 'Normativa AGN',
      page: 'trd' as const,
      steps: 'Explora las subseries 10.01 a 10.05 (retención 5/10 años y Conservación Total), revisa la autoclasificación de Autoevaluación (10.05) y administra la matriz RBAC.',
    },
    {
      title: '9. Auditoría y cierre',
      tag: 'Hash Chain',
      page: 'auditoria' as const,
      steps: 'Inspecciona cada evento append-only con su UUID, hash previo y hash encadenado SHA-256. Ejecuta «Verificar ahora» para comprobar la integridad de la cadena y los 1.842 binarios.',
    },
    {
      title: '10. Migración de legado',
      tag: 'Saneamiento',
      page: 'migracion' as const,
      steps: 'Asigna expediente destino y subserie/tipo TRD a los archivos heredados para renombrarlos al estándar oficial, sellarlos con SHA-256 e incorporarlos como v1.0.',
    },
  ];

  /** Descarga el fragmento SQL de referencia incluido en la guía y notifica el resultado. */
  downloadGuideSummary(): void {
    this.store.triggerCsvDownload('SGDRC_ESAP_Referencia_PostgreSQL.sql', POSTGRES_MIGRATION_SNIPPET);
    this.store.notify('Script SQL de referencia descargado');
  }
}
