import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { StatusBadge } from '../components/status-badge';
import { QUALITY_FACTORS } from '../data/sgdrc-seed';
import { ExpedienteItem } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-expedientes-page',
  imports: [MatIconModule, ReactiveFormsModule, PageHeader, ModalDialog, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (selectedCase(); as exp) {
      <section aria-label="Detalle de expediente">
        <button class="case-detail-back" type="button" (click)="selectedCaseCode.set(null)">
          <mat-icon class="mat-ico">arrow_back</mat-icon>
          Volver al listado de expedientes
        </button>

        <div class="case-detail-hero">
          <div class="case-detail-title">
            <div>
              <app-status-badge [label]="exp.processType" tone="blue" />
              <span class="mono">{{ exp.code }} · SNIES {{ exp.snies }}</span>
            </div>
            <h1>{{ exp.programName }}</h1>
            <p>{{ exp.region }} · Modalidad {{ exp.mode }} · Serie TRD 10 (Registros Calificados)</p>
          </div>
          <div class="case-detail-hero-actions">
            <button class="secondary-action" type="button" (click)="store.downloadFuidCsv(exp.code)">
              <mat-icon class="mat-ico">table_view</mat-icon>
              Generar reporte FUID
            </button>
            <button
              class="primary-action"
              type="button"
              [disabled]="exp.status === 'Cerrado FUID' || !store.currentUser().canAdminTrd"
              (click)="attemptCloseFuid(exp.code)"
            >
              <mat-icon class="mat-ico">lock</mat-icon>
              {{ exp.status === 'Cerrado FUID' ? 'Expediente cerrado' : 'Cerrar expediente FUID' }}
            </button>
          </div>
        </div>

        <div class="panel case-detail-status">
          <div class="case-detail-progress">
            <div>
              <span>Avance global del expediente</span>
              <strong>{{ exp.progress }}%</strong>
            </div>
            <div class="progress">
              <i [style.width.%]="exp.progress"></i>
            </div>
            <small>Estado actual: {{ exp.status }} · Actualizado {{ exp.updatedLabel }}</small>
          </div>
          <div class="case-detail-metrics">
            <div>
              <small>Folios cargados</small>
              <strong>{{ docsForCase(exp.code).length }} documentos</strong>
            </div>
            <div>
              <small>Condiciones aprobadas</small>
              <strong>{{ exp.approvedCount }} de 9</strong>
            </div>
            <div>
              <small>Condiciones pendientes</small>
              <strong>{{ exp.pendingCount }} por avalar</strong>
            </div>
            <div>
              <small>Radicado SACES</small>
              <strong>{{ exp.sacesRadicado || 'Pendiente de radicación' }}</strong>
            </div>
          </div>
        </div>

        <div class="panel case-detail-stepper">
          @for (stepName of stepperLabels; track stepName; let idx = $index) {
            <div [class.done]="idx + 1 < exp.stage || exp.status === 'Cerrado FUID'" [class.current]="idx + 1 === exp.stage && exp.status !== 'Cerrado FUID'">
              <i>{{ idx + 1 < exp.stage || exp.status === 'Cerrado FUID' ? '✓' : idx + 1 }}</i>
              <span>
                <strong>{{ stepName }}</strong>
                <small>{{ idx + 1 < exp.stage ? 'Completado' : idx + 1 === exp.stage ? 'Etapa activa' : 'Pendiente' }}</small>
              </span>
            </div>
          }
        </div>

        @if (closureWarning()) {
          <div class="login-error mt-4 flex items-center justify-between gap-4">
            <span>{{ closureWarning() }}</span>
            <button type="button" class="link-button" (click)="goToDocuments(exp.code)">
              Revisar documentos pendientes
            </button>
          </div>
        }

        <div class="case-detail-tabs">
          <button type="button" [class.active]="detailTab() === 'resumen'" (click)="detailTab.set('resumen')">
            Resumen de condiciones <span>9</span>
          </button>
          <button type="button" [class.active]="detailTab() === 'documentos'" (click)="detailTab.set('documentos')">
            Folios digitales <span>{{ docsForCase(exp.code).length }}</span>
          </button>
          <button type="button" [class.active]="detailTab() === 'actividad'" (click)="detailTab.set('actividad')">
            Actividad reciente <span>{{ auditForCase(exp.code).length }}</span>
          </button>
        </div>

        @if (detailTab() === 'resumen') {
          <div class="case-detail-grid">
            <article class="panel case-conditions">
              <div class="panel-head">
                <div>
                  <h2>Condiciones de Calidad (Decreto 1330 de 2019)</h2>
                  <p>Estado de consolidación documental por subserie TRD 10.01 y 10.02</p>
                </div>
              </div>
              @for (factor of qualityFactors; track factor.code; let idx = $index) {
                <article>
                  <span>{{ factor.code }}</span>
                  <div class="case-condition-copy">
                    <strong>{{ factor.name }}</strong>
                    <small>Peso evaluativo {{ factor.weight }}% · Subserie {{ idx < 3 ? '10.01' : '10.02' }}</small>
                  </div>
                  <app-status-badge
                    [label]="idx < exp.approvedCount ? 'Aprobada' : 'En revisión'"
                    [tone]="idx < exp.approvedCount ? 'green' : 'orange'"
                  />
                </article>
              }
            </article>

            <aside class="case-detail-side">
              <article class="panel case-team-card">
                <div class="panel-head">
                  <div>
                    <h2>Equipo responsable</h2>
                    <p>Asignación institucional</p>
                  </div>
                </div>
                <div>
                  <span>LG</span>
                  <p><strong>Laura Gómez Rodríguez</strong><small>Docente autora · Borradores v0.x</small></p>
                </div>
                <div>
                  <span>AM</span>
                  <p><strong>Ana Martínez López</strong><small>Coordinadora Territorial</small></p>
                </div>
                <div>
                  <span>RG</span>
                  <p><strong>Ricardo Grzon Bello</strong><small>Administrador Documental · Cierre FUID</small></p>
                </div>
              </article>

              <article class="case-deadline-card">
                <mat-icon class="mat-ico">event_upcoming</mat-icon>
                <div>
                  <small>Control de radicación SACES</small>
                  <strong>Cierre de cargue: 30 jun 2026</strong>
                  <p>Procedimiento FV-PT-019 exige 100% de folios en estado Aprobado antes del cierre FUID.</p>
                </div>
              </article>
            </aside>
          </div>
        } @else if (detailTab() === 'documentos') {
          <article class="panel case-document-list">
            <div class="panel-head">
              <div>
                <h2>Índice electrónico preliminar ({{ exp.code }})</h2>
                <p>Documentos incorporados bajo nomenclatura TRD institucional</p>
              </div>
              <button class="primary-action" type="button" (click)="goToDocuments(exp.code)">
                Gestionar en Documentos
              </button>
            </div>
            @for (doc of docsForCase(exp.code); track doc.id) {
              <article>
                <div class="file-icon">F{{ doc.folioNumber }}</div>
                <div>
                  <strong class="block text-slate-800 text-[13px]">{{ doc.name }}</strong>
                  <small class="mono">{{ doc.officialFilename }}</small>
                </div>
                <span class="mono text-xs font-bold text-slate-600">{{ doc.version }} · {{ doc.sizeLabel }}</span>
                <app-status-badge [label]="doc.status" />
                <button type="button" (click)="goToDocuments(exp.code)">
                  Abrir
                  <mat-icon class="mat-ico">open_in_new</mat-icon>
                </button>
              </article>
            }
            @if (docsForCase(exp.code).length === 0) {
              <div class="p-8 text-center text-xs text-slate-500">
                Este expediente aún no tiene documentos cargados.
              </div>
            }
          </article>
        } @else {
          <article class="panel case-detail-activity">
            <div class="panel-head">
              <div>
                <h2>Bitácora del expediente</h2>
                <p>Eventos registrados en la cadena criptográfica SHA-256</p>
              </div>
            </div>
            @for (a of auditForCase(exp.code); track a.sequenceId) {
              <article>
                <i [class]="a.tone">•</i>
                <div>
                  <strong class="block text-slate-800 text-xs">{{ a.action }} · {{ a.item }}</strong>
                  <small class="text-slate-500 text-[11px]">{{ a.user }} ({{ a.role }})</small>
                </div>
                <time class="text-xs text-slate-500">{{ a.time }}</time>
              </article>
            }
          </article>
        }
      </section>
    } @else {
      <section aria-label="Expedientes de Registro Calificado">
        <app-page-header
          eyebrow="Serie TRD 10 · Registros Calificados"
          title="Expedientes digitales"
          description="Control de apertura, consolidación de condiciones de calidad y cierre electrónico FUID (Ley 594 de 2000)."
        >
          <button actions class="primary-action" type="button" (click)="createOpen.set(true)">
            <mat-icon class="mat-ico">create_new_folder</mat-icon>
            Abrir expediente
          </button>
        </app-page-header>

        <div class="summary-strip">
          <span><b>{{ store.expedientes().length }}</b> Expedientes totales</span>
          <span><b>{{ countStatus('En elaboración') }}</b> En elaboración</span>
          <span><b>{{ countStatus('En revisión') }}</b> En revisión</span>
          <span><b>{{ countStatus('Por radicar') }}</b> Por radicar</span>
          <span><b>{{ countStatus('Cerrado FUID') }}</b> Cerrados FUID</span>
        </div>

        <div class="toolbar">
          <div class="search-box">
            <mat-icon class="mat-ico">search</mat-icon>
            <input
              type="text"
              placeholder="Buscar por código de expediente, SNIES o programa..."
              [value]="query()"
              (input)="onQuery($event)"
            />
          </div>
          <select aria-label="Filtrar por tipo de trámite" [value]="typeFilter()" (change)="onTypeChange($event)">
            <option value="Todos">Todos los trámites</option>
            <option value="RENOVACIÓN">Renovación</option>
            <option value="NUEVO">Registro nuevo</option>
            <option value="MODIFICACIÓN">Modificación</option>
          </select>
        </div>

        <div class="case-grid">
          @for (exp of filteredExpedientes(); track exp.code) {
            <article class="case-card">
              <div class="case-top">
                <span class="mono font-bold text-xs text-sky-900">{{ exp.code }}</span>
                <app-status-badge [label]="exp.status" />
              </div>
              <small>SNIES {{ exp.snies }} · {{ exp.processType }}</small>
              <h2>{{ exp.programName }}</h2>
              <p>{{ exp.region }} · Modalidad {{ exp.mode }}</p>

              <div class="case-progress">
                <div>
                  <span>Avance documental</span>
                  <b>{{ exp.progress }}%</b>
                </div>
                <div class="progress">
                  <i [style.width.%]="exp.progress"></i>
                </div>
              </div>

              <div class="condition-counts">
                <span><i class="ok"></i> {{ exp.approvedCount }} aprobadas</span>
                <span><i class="wait"></i> {{ exp.pendingCount }} pendientes</span>
              </div>

              <div class="case-footer">
                <span>Actualizado: {{ exp.updatedLabel }}</span>
                <div class="flex gap-3">
                  <button type="button" (click)="goToDocuments(exp.code)">
                    Documentos
                    <mat-icon class="mat-ico">description</mat-icon>
                  </button>
                  <button type="button" (click)="selectedCaseCode.set(exp.code)">
                    Ver expediente
                    <mat-icon class="mat-ico">chevron_right</mat-icon>
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      </section>
    }

    <app-modal-dialog
      [open]="createOpen()"
      eyebrow="Apertura de Expediente TRD"
      title="Nuevo expediente de Registro Calificado"
      (closed)="createOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="form" (ngSubmit)="submitCase()">
        <label class="select-label">
          <span>Programa académico (SNIES) *</span>
          <select formControlName="snies">
            @for (p of store.programs(); track p.snies) {
              <option [value]="p.snies">{{ p.snies }} · {{ p.name }} ({{ p.mode }})</option>
            }
          </select>
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Tipo de trámite SACES *</span>
            <select formControlName="processType">
              <option value="RENOVACIÓN">RENOVACIÓN</option>
              <option value="NUEVO">NUEVO</option>
              <option value="MODIFICACIÓN">MODIFICACIÓN</option>
            </select>
          </label>
          <label class="select-label">
            <span>Territorial responsable *</span>
            <select formControlName="region">
              <option value="Sede Central">Sede Central</option>
              <option value="Antioquia">Antioquia</option>
              <option value="Tolima">Tolima</option>
              <option value="Santander">Santander</option>
              <option value="Valle del Cauca">Valle del Cauca</option>
            </select>
          </label>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="createOpen.set(false)">Cancelar</button>
          <button class="primary-action" type="submit" [disabled]="form.invalid || saving()">
            <mat-icon class="mat-ico">create_new_folder</mat-icon>
            {{ saving() ? 'Abriendo...' : 'Abrir expediente' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
})
/** Gestiona la búsqueda, apertura, seguimiento y cierre FUID de expedientes. */
export class ExpedientesPage {
  readonly store = inject(SgdrcStore);
  private readonly fb = inject(FormBuilder);

  readonly qualityFactors = QUALITY_FACTORS;
  readonly stepperLabels = ['Alistamiento', 'Elaboración', 'Revisión', 'Radicación SACES', 'Cierre FUID'];

  readonly query = signal('');
  readonly typeFilter = signal('Todos');
  readonly selectedCaseCode = signal<string | null>(null);
  readonly detailTab = signal<'resumen' | 'documentos' | 'actividad'>('resumen');
  readonly createOpen = signal(false);
  readonly saving = signal(false);
  readonly closureWarning = signal('');

  readonly form = this.fb.nonNullable.group({
    snies: ['51868', Validators.required],
    processType: ['RENOVACIÓN' as 'RENOVACIÓN' | 'NUEVO' | 'MODIFICACIÓN', Validators.required],
    region: ['Sede Central', Validators.required],
  });

  readonly selectedCase = computed<ExpedienteItem | null>(() => {
    const code = this.selectedCaseCode();
    if (!code) return null;
    return this.store.expedientes().find((e) => e.code === code) ?? null;
  });

  readonly filteredExpedientes = computed(() => {
    const q = this.query().trim().toLowerCase();
    const t = this.typeFilter();
    return this.store.expedientes().filter((e) => {
      if (t !== 'Todos' && e.processType !== t) return false;
      if (q && !`${e.code} ${e.snies} ${e.programName} ${e.region}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  /** Cuenta los expedientes que se encuentran en el estado indicado. */
  countStatus(status: ExpedienteItem['status']): number {
    return this.store.expedientes().filter((e) => e.status === status).length;
  }

  /** Obtiene los documentos asociados al código de expediente. */
  docsForCase(code: string) {
    return this.store.documents().filter((d) => d.expedienteCode === code);
  }

  /** Recupera los eventos de auditoría relacionados con el expediente o con cierres FUID. */
  auditForCase(code: string) {
    return this.store.audits().filter((a) => a.item.includes(code) || a.action.includes('FUID')).slice(0, 8);
  }

  /** Solicita el cierre FUID y conserva el motivo presentado si la operación falla. */
  async attemptCloseFuid(code: string): Promise<void> {
    const result = await this.store.closeExpedienteFuid(code);
    if (!result.ok) {
      this.closureWarning.set(
        result.error ??
          'No es posible ejecutar el cierre FUID: existen folios sin aprobación definitiva (regla Ley 594 / Manual EI-MA-001).',
      );
    } else {
      this.closureWarning.set('');
    }
  }

  /** Selecciona un expediente y navega al módulo de sus documentos. */
  goToDocuments(code: string): void {
    this.store.selectedExpedienteCode.set(code);
    this.store.navigate('documentos');
  }

  /** Actualiza el texto de búsqueda aplicado a expedientes. */
  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Actualiza el filtro por tipo de trámite SACES. */
  onTypeChange(event: Event): void {
    this.typeFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Valida y solicita la apertura del expediente seleccionado en el formulario. */
  async submitCase(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const v = this.form.getRawValue();
      const created = await this.store.openExpediente({
        sniesCode: v.snies,
        processType: v.processType,
        region: v.region,
      });
      if (created) {
        this.createOpen.set(false);
        this.selectedCaseCode.set(created.code);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
