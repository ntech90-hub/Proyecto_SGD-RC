import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { AuditItem } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-audit-page',
  imports: [MatIconModule, PageHeader, ModalDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Auditoría Append-Only e integridad SHA-256">
      <app-page-header
        eyebrow="Trazabilidad Inmutable · Cadena de Hash SHA-256"
        title="Auditoría y cierre"
        description="Registro append-only con encadenamiento criptográfico por evento, validación nocturna de binarios SMB y exportación forense."
      >
        <button actions class="secondary-action" type="button" (click)="exportCsv()">
          <mat-icon class="mat-ico">download</mat-icon>
          Exportar bitácora CSV
        </button>
      </app-page-header>

      <div class="integrity-strip">
        <div class="integrity-score">
          <span>
            <mat-icon class="mat-ico">verified_user</mat-icon>
          </span>
          <div>
            <strong>{{ store.chainVerificationStatus().intact ? '100% Íntegro' : 'Alerta' }}</strong>
            <span>Estado cadena SHA-256</span>
          </div>
        </div>
        <div>
          <strong>1.842 binarios</strong>
          <small>Custodia SMB validada</small>
        </div>
        <div>
          <strong>{{ store.chainVerificationStatus().total }} eventos</strong>
          <small>Última verificación: {{ store.chainVerificationStatus().lastVerified }}</small>
        </div>
        <div>
          <strong>{{ store.chainVerificationStatus().discrepancies }} discrepancias</strong>
          <small>Política WORM / Append-Only</small>
        </div>
        <button type="button" (click)="store.verifyAuditChainNow()">
          Verificar ahora
        </button>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <mat-icon class="mat-ico">search</mat-icon>
          <input
            type="text"
            placeholder="Filtrar por usuario, acción, archivo o hash..."
            [value]="query()"
            (input)="onQuery($event)"
          />
        </div>
        <select aria-label="Filtrar por acción" [value]="actionFilter()" (change)="onActionFilter($event)">
          <option value="Todas">Todas las acciones</option>
          <option value="APROBACIÓN">Aprobación</option>
          <option value="DEVOLUCIÓN">Devolución</option>
          <option value="CHECK_OUT">Check-out / Check-in</option>
          <option value="CARGA_DOCUMENTAL">Carga documental</option>
          <option value="CIERRE_EXPEDIENTE_FUID">Cierre FUID</option>
          <option value="INTEGRIDAD">Integridad</option>
        </select>
        <input
          type="date"
          class="date-input"
          aria-label="Filtrar por fecha"
          [value]="dateFilter()"
          (change)="onDateFilter($event)"
        />
      </div>

      <article class="panel audit-list">
        @for (a of filteredAudits(); track a.sequenceId) {
          <div class="audit-row">
            <div class="audit-icon" [class]="a.tone">
              <mat-icon class="mat-ico">{{ iconFor(a.action) }}</mat-icon>
            </div>
            <div>
              <strong>#{{ a.sequenceId }} · {{ a.action }} · {{ a.item }}</strong>
              <small>{{ a.user }} ({{ a.role }}) · IP {{ a.ip }} · Hash: <span class="mono">{{ a.entryHash.slice(0, 18) }}...</span></small>
            </div>
            <time>{{ a.time }}</time>
            <button type="button" (click)="selectedAudit.set(a)">Ver detalle</button>
          </div>
        }
        @if (filteredAudits().length === 0) {
          <div class="p-8 text-center text-xs text-slate-500">
            No se encontraron eventos de auditoría con los criterios seleccionados.
          </div>
        }
      </article>
    </section>

    <app-modal-dialog
      [open]="!!selectedAudit()"
      [eyebrow]="'Evidencia Criptográfica · Secuencia #' + (selectedAudit()?.sequenceId ?? '')"
      [title]="selectedAudit()?.action ?? ''"
      (closed)="selectedAudit.set(null)"
    >
      @if (selectedAudit(); as item) {
        <div class="p-5 flex flex-col gap-2.5 text-xs">
          <div class="detail-field">
            <span>Event UUID</span>
            <strong class="mono">{{ item.eventId }}</strong>
          </div>
          <div class="detail-field">
            <span>Marca temporal UTC</span>
            <strong class="mono">{{ item.timestampIso }}</strong>
          </div>
          <div class="detail-field">
            <span>Actor / Rol / IP</span>
            <strong>{{ item.user }} ({{ item.role }}) · {{ item.ip }}</strong>
          </div>
          <div class="detail-field">
            <span>Objeto afectado</span>
            <strong>{{ item.item }}</strong>
          </div>
          <div class="path-preview">
            <small>Previous Entry Hash (SHA-256)</small>
            <code class="mono">{{ item.previousEntryHash }}</code>
          </div>
          <div class="path-preview">
            <small>Entry Hash Encadenado (SHA-256)</small>
            <code class="mono">{{ item.entryHash }}</code>
          </div>
          @if (item.fileSha256) {
            <div class="path-preview">
              <small>Digest Binario del Archivo (SHA-256)</small>
              <code class="mono">{{ item.fileSha256 }}</code>
            </div>
          }
        </div>
      }
      <div modal-footer class="modal-footer-bar">
        <span>Registro protegido por trigger BEFORE UPDATE OR DELETE en PostgreSQL.</span>
        <button class="primary-action" type="button" (click)="selectedAudit.set(null)">Cerrar</button>
      </div>
    </app-modal-dialog>
  `,
})
/** Permite filtrar, inspeccionar y exportar la bitácora de auditoría. */
export class AuditPage {
  readonly store = inject(SgdrcStore);

  readonly query = signal('');
  readonly actionFilter = signal('Todas');
  readonly dateFilter = signal('');
  readonly selectedAudit = signal<AuditItem | null>(null);

  readonly filteredAudits = computed(() => {
    const q = this.query().trim().toLowerCase();
    const act = this.actionFilter();
    const dt = this.dateFilter();
    return this.store.audits().filter((a) => {
      if (act !== 'Todas' && !a.action.includes(act)) return false;
      if (dt && !a.timestampIso.startsWith(dt)) return false;
      if (q && !`${a.action} ${a.user} ${a.item} ${a.entryHash}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  /** Selecciona un icono de interfaz según la categoría de acción auditada. */
  iconFor(action: string): string {
    if (action.includes('APROB')) return 'verified';
    if (action.includes('DEVOL')) return 'assignment_return';
    if (action.includes('CHECK')) return 'lock';
    if (action.includes('INTEGRIDAD')) return 'shield';
    if (action.includes('FUID')) return 'folder_zip';
    return 'history';
  }

  /** Actualiza el término de búsqueda de la bitácora. */
  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Cambia el filtro por categoría de acción. */
  onActionFilter(event: Event): void {
    this.actionFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Cambia la fecha usada para filtrar los eventos de auditoría. */
  onDateFilter(event: Event): void {
    this.dateFilter.set((event.target as HTMLInputElement).value);
  }

  /** Exporta en CSV las entradas que coinciden con los filtros actuales. */
  exportCsv(): void {
    const header = 'Secuencia;EventId;FechaUTC;Accion;Usuario;IP;Objeto;EntryHash;PreviousHash\n';
    const rows = this.filteredAudits()
      .map(
        (a) =>
          `${a.sequenceId};${a.eventId};${a.timestampIso};${a.action};${a.user};${a.ip};"${a.item}";${a.entryHash};${a.previousEntryHash}`,
      )
      .join('\n');
    this.store.triggerCsvDownload('Bitacora_Auditoria_SHA256_ESAP.csv', header + rows);
    this.store.notify('Bitácora criptográfica exportada a CSV');
  }
}
