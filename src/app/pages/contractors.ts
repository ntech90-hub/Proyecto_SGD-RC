import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { StatusBadge } from '../components/status-badge';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-contractors-page',
  imports: [MatIconModule, ReactiveFormsModule, PageHeader, ModalDialog, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Control de contratistas CPS">
      <app-page-header
        eyebrow="Control de Acceso por Vigencia Contractual"
        title="Contratistas CPS"
        description="Asignación de permisos temporales por contrato de prestación de servicios, programa SNIES y territorial."
      >
        <button actions class="primary-action" type="button" (click)="createOpen.set(true)">
          <mat-icon class="mat-ico">person_add</mat-icon>
          Nueva asignación
        </button>
      </app-page-header>

      <div class="contract-summary">
        <div>
          <strong>{{ store.contractors().length }}</strong>
          <span>Contratos vinculados</span>
        </div>
        <div>
          <strong>{{ activeCount() }}</strong>
          <span>CPS vigentes</span>
        </div>
        <div>
          <strong>{{ expiredCount() }}</strong>
          <span>Contratos vencidos</span>
        </div>
        <label>
          <input
            type="checkbox"
            [checked]="onlyActive()"
            (change)="onOnlyActiveChange($event)"
          />
          Solo vigentes
        </label>
      </div>

      <div class="panel table-panel">
        <table>
          <thead>
            <tr>
              <th>Contratista / Usuario</th>
              <th>Contrato CPS</th>
              <th>Programa asignado</th>
              <th>Territorial</th>
              <th>Vigencia</th>
              <th>Acceso SGDRC</th>
            </tr>
          </thead>
          <tbody>
            @for (c of filteredContractors(); track c.contract) {
              <tr>
                <td>
                  <div class="person-cell">
                    <span>{{ initialsOf(c.name) }}</span>
                    <div>
                      <strong class="block text-slate-800">{{ c.name }}</strong>
                      <small class="mono">{{ c.user }}</small>
                    </div>
                  </div>
                </td>
                <td class="mono font-bold text-sky-900">{{ c.contract }}</td>
                <td>{{ c.program }}</td>
                <td>{{ c.region }}</td>
                <td class="mono text-xs">{{ c.start }} → {{ c.end }}</td>
                <td>
                  <app-status-badge
                    [label]="c.active ? 'Vigente · Acceso activo' : 'Vencido · Acceso revocado'"
                    [tone]="c.active ? 'green' : 'red'"
                  />
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (expiredCount() > 0) {
        <div class="login-error mt-4 flex items-center gap-3">
          <mat-icon class="mat-ico">gpp_maybe</mat-icon>
          <span>
            Regla de seguridad ESAP: {{ expiredCount() }} usuario(s) con contrato vencido quedan bloqueados automáticamente para carga documental (HTTP 403 en API).
          </span>
        </div>
      }
    </section>

    <app-modal-dialog
      [open]="createOpen()"
      eyebrow="Vinculación Temporal CPS"
      title="Nueva asignación de contratista"
      (closed)="createOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="form" (ngSubmit)="submitContractor()">
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Nombre completo *</span>
            <input class="date-input" formControlName="name" placeholder="Ej: Camilo Duarte" />
          </label>
          <label class="select-label">
            <span>Usuario institucional *</span>
            <input class="date-input" formControlName="user" placeholder="Ej: camilo.duarte" />
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Número de contrato CPS *</span>
            <input class="date-input" formControlName="contract" placeholder="CPS-2026-0915" />
          </label>
          <label class="select-label">
            <span>Territorial *</span>
            <select formControlName="region">
              <option value="Sede Central">Sede Central</option>
              <option value="Antioquia">Antioquia</option>
              <option value="Tolima">Tolima</option>
              <option value="Santander">Santander</option>
              <option value="Valle del Cauca">Valle del Cauca</option>
            </select>
          </label>
        </div>
        <label class="select-label">
          <span>Programa asignado *</span>
          <select formControlName="program">
            @for (p of store.programs(); track p.snies) {
              <option [value]="p.name">{{ p.name }} ({{ p.snies }})</option>
            }
          </select>
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Fecha inicio *</span>
            <input class="date-input" type="date" formControlName="start" />
          </label>
          <label class="select-label">
            <span>Fecha terminación *</span>
            <input class="date-input" type="date" formControlName="end" />
          </label>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="createOpen.set(false)">Cancelar</button>
          <button class="primary-action" type="submit" [disabled]="form.invalid || saving()">
            <mat-icon class="mat-ico">save</mat-icon>
            {{ saving() ? 'Guardando...' : 'Guardar asignación' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>
  `,
})
/** Consulta las vigencias de contratistas y registra nuevas asignaciones CPS. */
export class ContractorsPage {
  readonly store = inject(SgdrcStore);
  private readonly fb = inject(FormBuilder);

  readonly onlyActive = signal(false);
  readonly createOpen = signal(false);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(4)]],
    user: ['', [Validators.required, Validators.minLength(3)]],
    contract: ['CPS-2026-', Validators.required],
    program: ['Maestría en Administración Pública', Validators.required],
    region: ['Sede Central', Validators.required],
    start: ['2026-03-01', Validators.required],
    end: ['2026-12-31', Validators.required],
  });

  readonly activeCount = computed(() => this.store.contractors().filter((c) => c.active).length);
  readonly expiredCount = computed(() => this.store.contractors().filter((c) => !c.active).length);

  readonly filteredContractors = computed(() => {
    const list = this.store.contractors();
    return this.onlyActive() ? list.filter((c) => c.active) : list;
  });

  /** Genera las iniciales de visualización a partir de las primeras palabras del nombre. */
  initialsOf(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }

  /** Actualiza el filtro para mostrar únicamente contratos activos. */
  onOnlyActiveChange(event: Event): void {
    this.onlyActive.set((event.target as HTMLInputElement).checked);
  }

  /** Valida y registra la asignación del contratista mediante el estado central. */
  async submitContractor(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const v = this.form.getRawValue();
      const ok = await this.store.addContractor({
        name: v.name.trim(),
        user: v.user.trim().toLowerCase(),
        contract: v.contract.trim(),
        program: v.program,
        region: v.region,
        start: v.start,
        end: v.end,
      });
      if (ok) {
        this.createOpen.set(false);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
