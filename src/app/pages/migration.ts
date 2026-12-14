import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { StatusBadge } from '../components/status-badge';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-migration-page',
  imports: [MatIconModule, PageHeader, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Migración y saneamiento de archivos heredados">
      <app-page-header
        eyebrow="Saneamiento Documental · Archivo Heredado"
        title="Migración de legado"
        description="Normalización de repositorios históricos hacia la nomenclatura TRD Serie 10, asignación de expediente y sellado SHA-256."
      >
        <button actions class="primary-action" type="button" (click)="store.addLegacyBatch()">
          <mat-icon class="mat-ico">create_new_folder</mat-icon>
          Cargar lote heredado
        </button>
      </app-page-header>

      <div class="migration-kpis">
        <article>
          <div class="migration-ring">
            <b>{{ progressPercent() }}%</b>
          </div>
          <div>
            <strong>{{ store.legacyProcessedCount() }} / {{ store.legacyTotalCount() }}</strong>
            <p>Archivos saneados</p>
            <small>Migración nacional consolidada</small>
          </div>
        </article>
        <article>
          <div class="kpi-icon kpi-blue">
            <mat-icon>auto_fix_high</mat-icon>
          </div>
          <div>
            <strong>4.797</strong>
            <p>Clasificación automática</p>
            <small>Emparejados por SNIES y carpeta</small>
          </div>
        </article>
        <article>
          <div class="kpi-icon kpi-orange">
            <mat-icon>pending_actions</mat-icon>
          </div>
          <div>
            <strong>{{ store.pendingLegacyCount() }}</strong>
            <p>Pendientes de clasificación</p>
            <small>Requieren asignación manual</small>
          </div>
        </article>
      </div>

      <article class="panel migration-panel">
        <div class="panel-head">
          <div>
            <h2>Bandeja de saneamiento manual</h2>
            <p>Asigna el expediente destino y subserie TRD para incorporar cada archivo con versión oficial v1.0</p>
          </div>
          <app-status-badge [label]="store.legacyFiles().length + ' en bandeja inmediata'" tone="orange" />
        </div>

        @for (file of store.legacyFiles(); track file.id) {
          <div class="migration-row">
            <div class="file-icon">LEG</div>
            <div>
              <strong>{{ file.filename }}</strong>
              <small class="mono">{{ file.sourcePath }} · {{ file.sizeLabel }}</small>
            </div>
            <select
              aria-label="Seleccionar expediente destino"
              [value]="getExpedienteChoice(file.id, file.selectedExpediente)"
              (change)="setExpedienteChoice(file.id, $event)"
            >
              @for (exp of store.expedientes(); track exp.code) {
                <option [value]="exp.code">{{ exp.code }} · {{ exp.programName }}</option>
              }
            </select>
            <select
              aria-label="Seleccionar subserie TRD"
              [value]="getSubseriesChoice(file.id, file.selectedSubseriesType)"
              (change)="setSubseriesChoice(file.id, $event)"
            >
              <option value="10.01 · 01 Denominación">10.01 · 01 Denominación</option>
              <option value="10.02 · 02 Profesores">10.02 · 02 Profesores</option>
              <option value="10.02 · 03 Medios y recursos">10.02 · 03 Medios y recursos</option>
              <option value="10.03 · 03 Comunicaciones">10.03 · 03 Comunicaciones</option>
              <option value="10.05 · 01 Informe de autoevaluación">10.05 · 01 Informe de autoevaluación</option>
            </select>
            <button type="button" (click)="classify(file.id, file.selectedExpediente, file.selectedSubseriesType)">
              Clasificar
            </button>
          </div>
        }

        @if (store.legacyFiles().length === 0) {
          <div class="p-8 text-center text-xs text-slate-500">
            Todos los archivos inmediatos fueron clasificados y trasladados al repositorio oficial. Usa «Cargar lote heredado» para simular un nuevo escaneo SMB.
          </div>
        }
      </article>
    </section>
  `,
})
/** Presenta el avance de migración y permite clasificar archivos heredados pendientes. */
export class MigrationPage {
  readonly store = inject(SgdrcStore);

  private readonly expOverrides = signal<Record<string, string>>({});
  private readonly subOverrides = signal<Record<string, string>>({});

  readonly progressPercent = computed(() =>
    Math.min(100, Math.round((this.store.legacyProcessedCount() / this.store.legacyTotalCount()) * 100)),
  );

  /** Resuelve el expediente elegido para un archivo o usa el valor sugerido por la API. */
  getExpedienteChoice(fileId: string, fallback: string): string {
    return this.expOverrides()[fileId] ?? fallback;
  }

  /** Resuelve la subserie elegida para un archivo o mantiene la sugerida por la API. */
  getSubseriesChoice(fileId: string, fallback: string): string {
    return this.subOverrides()[fileId] ?? fallback;
  }

  /** Guarda temporalmente el expediente destino elegido para un archivo heredado. */
  setExpedienteChoice(fileId: string, event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.expOverrides.update((m) => ({ ...m, [fileId]: val }));
  }

  /** Guarda temporalmente la subserie elegida para un archivo heredado. */
  setSubseriesChoice(fileId: string, event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.subOverrides.update((m) => ({ ...m, [fileId]: val }));
  }

  /** Envía la clasificación final del archivo con las opciones elegidas en la interfaz. */
  async classify(fileId: string, defaultExp: string, defaultSub: string): Promise<void> {
    const expCode = this.getExpedienteChoice(fileId, defaultExp);
    const subType = this.getSubseriesChoice(fileId, defaultSub);
    await this.store.classifyLegacyFile(fileId, expCode, subType);
  }
}
