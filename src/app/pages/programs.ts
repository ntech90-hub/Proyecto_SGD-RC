import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { StatusBadge } from '../components/status-badge';
import { PROGRAM_REGION_COLORS } from '../data/sgdrc-seed';
import { ProgramItem } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-programs-page',
  imports: [MatIconModule, ReactiveFormsModule, PageHeader, ModalDialog, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (selectedProgram(); as p) {
      <section aria-label="Detalle del programa académico">
        <button class="case-detail-back" type="button" (click)="selectedProgram.set(null)">
          <mat-icon class="mat-ico">arrow_back</mat-icon>
          Volver a programas académicos
        </button>

        <div class="case-detail-hero">
          <div class="case-detail-title">
            <div>
              <app-status-badge [label]="'SNIES ' + p.snies" tone="blue" />
              <span>{{ p.level }} · {{ p.mode }}</span>
            </div>
            <h1>{{ p.name }}</h1>
            <p>{{ p.title }} · {{ p.city }} · {{ p.area }}</p>
          </div>
          <div class="case-detail-hero-actions">
            <button class="secondary-action" type="button" (click)="store.openAccreditation(p.snies)">
              <mat-icon class="mat-ico">workspace_premium</mat-icon>
              Ver proceso CNA
            </button>
            <button class="primary-action" type="button" (click)="store.navigate('expedientes')">
              <mat-icon class="mat-ico">folder_open</mat-icon>
              Ir a expedientes
            </button>
          </div>
        </div>

        <div class="panel case-detail-status">
          <div class="case-detail-progress">
            <div>
              <span>Avance integral de condiciones</span>
              <strong>{{ p.progress }}%</strong>
            </div>
            <div class="progress">
              <i [style.width.%]="p.progress"></i>
            </div>
            <small>Estado MEN: {{ p.status }} · Vigente hasta {{ p.nextEvaluation }}</small>
          </div>
          <div class="case-detail-metrics">
            <div>
              <small>Resolución MEN</small>
              <strong>{{ p.resolution }}</strong>
            </div>
            <div>
              <small>Fecha resolución</small>
              <strong>{{ p.resolutionDate }}</strong>
            </div>
            <div>
              <small>Créditos / Duración</small>
              <strong>{{ p.credits }} créd. / {{ p.duration }} sem.</strong>
            </div>
            <div>
              <small>Acreditación CNA</small>
              <strong>{{ p.accredited }}</strong>
            </div>
          </div>
        </div>

        <article class="panel program-information mt-4">
          <div class="panel-head">
            <div>
              <h2>Ficha Institucional SNIES — ESAP</h2>
              <p>Datos maestros del programa según registro del Ministerio de Educación Nacional</p>
            </div>
            <app-status-badge [label]="p.status" />
          </div>
          <dl>
            <div>
              <dt>Código SNIES</dt>
              <dd class="mono">{{ p.snies }}</dd>
            </div>
            <div>
              <dt>Título que otorga</dt>
              <dd>{{ p.title }}</dd>
            </div>
            <div>
              <dt>Territorial sede</dt>
              <dd>{{ p.region }} ({{ p.city }})</dd>
            </div>
            <div>
              <dt>Periodicidad de admisión</dt>
              <dd>{{ p.admission }}</dd>
            </div>
            <div>
              <dt>Año de creación</dt>
              <dd>{{ p.created }}</dd>
            </div>
            <div>
              <dt>Próxima evaluación / corte</dt>
              <dd>{{ p.nextEvaluation }}</dd>
            </div>
          </dl>
          <div class="academic-accreditation-cta">
            <div>
              <mat-icon class="mat-ico">verified</mat-icon>
              <div>
                <small>Seguimiento de Alta Calidad (CNA)</small>
                <strong>Estado actual: {{ p.accredited }}</strong>
              </div>
            </div>
            <button class="primary-action" type="button" (click)="store.openAccreditation(p.snies)">
              Abrir tablero de Acreditación
            </button>
          </div>
        </article>

        <article class="panel program-expedients">
          <div class="panel-head">
            <div>
              <h2>Expedientes documentales asociados</h2>
              <p>Procesos de Registro Calificado vinculados a este código SNIES</p>
            </div>
          </div>
          @for (exp of relatedExpedientes(p.snies); track exp.code) {
            <article>
              <div class="file-icon">EXP</div>
              <div>
                <strong class="block text-slate-800 text-[13px]">{{ exp.code }} · {{ exp.processType }}</strong>
                <small>{{ exp.region }} · {{ exp.approvedCount }} aprobadas · {{ exp.pendingCount }} pendientes</small>
              </div>
              <div class="table-progress">
                <div class="progress">
                  <i [style.width.%]="exp.progress"></i>
                </div>
                <span>{{ exp.progress }}%</span>
              </div>
              <button class="secondary-action" type="button" (click)="openExpedient(exp.code)">
                Abrir documentos
              </button>
            </article>
          }
          @if (relatedExpedientes(p.snies).length === 0) {
            <div class="p-6 text-center text-xs text-slate-500">
              No hay expedientes activos para SNIES {{ p.snies }}. Puedes crear uno en el módulo Expedientes.
            </div>
          }
        </article>
      </section>
    } @else {
      <section aria-label="Programas académicos">
        <app-page-header
          eyebrow="Catálogo Institucional SNIES"
          title="Programas académicos"
          description="Oferta académica ESAP con seguimiento de resoluciones MEN, autoevaluación y acreditación CNA."
        >
          <div actions class="flex gap-2 flex-wrap">
            <button class="secondary-action" type="button" (click)="exportCsv()">
              <mat-icon class="mat-ico">download</mat-icon>
              Exportar CSV
            </button>
            <button class="primary-action" type="button" (click)="createOpen.set(true)">
              <mat-icon class="mat-ico">add</mat-icon>
              Nuevo programa
            </button>
          </div>
        </app-page-header>

        <div class="academic-summary">
          <article>
            <strong>{{ store.programs().length }}</strong>
            <span>Programas activos</span>
            <small>Pregrado, especialización y maestría</small>
          </article>
          <article>
            <strong>{{ countByLevel('Pregrado') }}</strong>
            <span>Pregrado</span>
            <small>Presencial y distancia</small>
          </article>
          <article>
            <strong>{{ countByLevel('Maestría') }}</strong>
            <span>Maestrías</span>
            <small>Posgrado profesionalizante</small>
          </article>
          <article>
            <strong>{{ countByLevel('Especialización') }}</strong>
            <span>Especializaciones</span>
            <small>Gestión y finanzas públicas</small>
          </article>
          <article>
            <strong>{{ inProcessCount() }}</strong>
            <span>En trámite MEN</span>
            <small>Renovación o modificación</small>
          </article>
        </div>

        <div class="toolbar">
          <div class="search-box">
            <mat-icon class="mat-ico">search</mat-icon>
            <input
              type="text"
              placeholder="Buscar por código SNIES, denominación o resolución..."
              [value]="query()"
              (input)="onQuery($event)"
            />
          </div>
          <select aria-label="Filtrar por modalidad" [value]="modeFilter()" (change)="onModeChange($event)">
            <option value="Todas">Todas las modalidades</option>
            <option value="Presencial">Presencial</option>
            <option value="A distancia">A distancia</option>
            <option value="Virtual">Virtual</option>
          </select>
          <select aria-label="Filtrar por nivel" [value]="levelFilter()" (change)="onLevelChange($event)">
            <option value="Todos">Todos los niveles</option>
            <option value="Pregrado">Pregrado</option>
            <option value="Especialización">Especialización</option>
            <option value="Maestría">Maestría</option>
          </select>
        </div>

        <div class="panel table-panel academic-table">
          <table>
            <thead>
              <tr>
                <th>SNIES</th>
                <th>Programa y territorial</th>
                <th>Nivel y modalidad</th>
                <th>Resolución MEN</th>
                <th>Acreditación CNA</th>
                <th>Avance</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              @for (p of filteredPrograms(); track p.snies) {
                <tr class="academic-program-row" (click)="selectedProgram.set(p)">
                  <td class="mono font-bold text-sky-900">{{ p.snies }}</td>
                  <td>
                    <strong>{{ p.name }}</strong>
                    <div class="territory-program-tag" [style.border-color]="regionColor(p.region)">
                      <i [style.background]="regionColor(p.region)"></i>
                      <span>{{ p.region }}</span>
                    </div>
                  </td>
                  <td>
                    <strong>{{ p.level }}</strong>
                    <small>{{ p.mode }} · {{ p.credits }} créd.</small>
                  </td>
                  <td>
                    <strong>Res. {{ p.resolution }}</strong>
                    <small>{{ p.resolutionDate }}</small>
                  </td>
                  <td>
                    <strong>{{ p.accredited }}</strong>
                    <button
                      type="button"
                      class="accreditation-link"
                      (click)="$event.stopPropagation(); store.openAccreditation(p.snies)"
                    >
                      Ver tablero CNA
                    </button>
                  </td>
                  <td>
                    <div class="table-progress">
                      <div class="progress">
                        <i [style.width.%]="p.progress"></i>
                      </div>
                      <span class="font-bold text-xs">{{ p.progress }}%</span>
                    </div>
                  </td>
                  <td>
                    <app-status-badge [label]="p.status" />
                  </td>
                  <td>
                    <button
                      type="button"
                      class="row-action"
                      aria-label="Ver ficha"
                      (click)="$event.stopPropagation(); selectedProgram.set(p)"
                    >
                      <mat-icon class="mat-ico">chevron_right</mat-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="table-footer">
            Mostrando {{ filteredPrograms().length }} de {{ store.programs().length }} programas académicos registrados. Haz clic en una fila para ver la ficha SNIES.
          </div>
        </div>
      </section>
    }

    <app-modal-dialog
      [open]="createOpen()"
      eyebrow="Registro SNIES"
      title="Registrar programa académico"
      (closed)="createOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="form" (ngSubmit)="submitProgram()">
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Código SNIES *</span>
            <input class="date-input" formControlName="snies" placeholder="Ej: 118420" />
          </label>
          <label class="select-label">
            <span>Nivel de formación *</span>
            <select formControlName="level">
              <option value="Pregrado">Pregrado</option>
              <option value="Especialización">Especialización</option>
              <option value="Maestría">Maestría</option>
            </select>
          </label>
        </div>
        <label class="select-label">
          <span>Nombre oficial del programa *</span>
          <input class="date-input" formControlName="name" placeholder="Ej: Especialización en Gobierno Digital" />
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Modalidad</span>
            <select formControlName="mode">
              <option value="Presencial">Presencial</option>
              <option value="A distancia">A distancia</option>
              <option value="Virtual">Virtual</option>
            </select>
          </label>
          <label class="select-label">
            <span>Territorial</span>
            <select formControlName="region">
              <option value="Sede Central">Sede Central</option>
              <option value="Antioquia">Antioquia</option>
              <option value="Tolima">Tolima</option>
              <option value="Santander">Santander</option>
              <option value="Valle del Cauca">Valle del Cauca</option>
            </select>
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Resolución MEN</span>
            <input class="date-input" formControlName="resolution" placeholder="Ej: 014500" />
          </label>
          <label class="select-label">
            <span>Créditos académicos</span>
            <input class="date-input" type="number" formControlName="credits" />
          </label>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="createOpen.set(false)">Cancelar</button>
          <button class="primary-action" type="submit" [disabled]="form.invalid || saving()">
            <mat-icon class="mat-ico">save</mat-icon>
            {{ saving() ? 'Guardando...' : 'Guardar programa' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
})
/** Permite consultar, filtrar, crear y exportar el catálogo institucional SNIES. */
export class ProgramsPage {
  readonly store = inject(SgdrcStore);
  private readonly fb = inject(FormBuilder);

  readonly query = signal('');
  readonly modeFilter = signal('Todas');
  readonly levelFilter = signal('Todos');
  readonly selectedProgram = signal<ProgramItem | null>(null);
  readonly createOpen = signal(false);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    snies: ['', [Validators.required, Validators.minLength(4)]],
    name: ['', [Validators.required, Validators.minLength(5)]],
    level: ['Especialización', Validators.required],
    mode: ['Virtual', Validators.required],
    region: ['Sede Central', Validators.required],
    resolution: ['En trámite', Validators.required],
    credits: [24, [Validators.required, Validators.min(1)]],
  });

  readonly filteredPrograms = computed(() => {
    const q = this.query().trim().toLowerCase();
    const mode = this.modeFilter();
    const level = this.levelFilter();
    return this.store.programs().filter((p) => {
      if (mode !== 'Todas' && p.mode !== mode) return false;
      if (level !== 'Todos' && p.level !== level) return false;
      if (q && !`${p.snies} ${p.name} ${p.resolution} ${p.region}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  readonly inProcessCount = computed(
    () => this.store.programs().filter((p) => p.status !== 'Vigente').length,
  );

  /** Cuenta los programas cuyo nivel académico coincide con el solicitado. */
  countByLevel(level: string): number {
    return this.store.programs().filter((p) => p.level === level).length;
  }

  /** Resuelve el color institucional asociado a una territorial. */
  regionColor(region: string): string {
    return PROGRAM_REGION_COLORS[region] ?? '#146499';
  }

  /** Busca los expedientes vinculados al código SNIES indicado. */
  relatedExpedientes(snies: string) {
    return this.store.expedientes().filter((e) => e.snies === snies);
  }

  /** Abre la vista de documentos para el expediente seleccionado. */
  openExpedient(code: string): void {
    this.store.selectedExpedienteCode.set(code);
    this.store.navigate('documentos');
  }

  /** Actualiza el término usado para filtrar el catálogo de programas. */
  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Cambia el filtro de modalidad aplicado a la lista de programas. */
  onModeChange(event: Event): void {
    this.modeFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Cambia el filtro de nivel académico aplicado a la lista. */
  onLevelChange(event: Event): void {
    this.levelFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Exporta a CSV los programas que coinciden con los filtros actuales. */
  exportCsv(): void {
    const header = 'SNIES;Programa;Nivel;Modalidad;Territorial;Resolucion;Avance;Estado\n';
    const rows = this.filteredPrograms()
      .map((p) => `${p.snies};"${p.name}";${p.level};${p.mode};${p.region};${p.resolution};${p.progress}%;${p.status}`)
      .join('\n');
    this.store.triggerCsvDownload('Programas_Academicos_ESAP.csv', header + rows);
    this.store.notify('Catálogo de programas exportado a CSV');
  }

  /** Valida y envía el formulario de alta; limpia y cierra el formulario si se crea. */
  async submitProgram(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const v = this.form.getRawValue();
      const ok = await this.store.addProgram({
        snies: v.snies.trim(),
        name: v.name.trim(),
        level: v.level,
        mode: v.mode,
        region: v.region,
        resolution: v.resolution.trim(),
        credits: Number(v.credits),
      });
      if (ok) {
        this.form.reset({
          snies: '',
          name: '',
          level: 'Especialización',
          mode: 'Virtual',
          region: 'Sede Central',
          resolution: 'En trámite',
          credits: 24,
        });
        this.createOpen.set(false);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
