import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { StatusBadge } from '../components/status-badge';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-trd-page',
  imports: [MatIconModule, ReactiveFormsModule, PageHeader, ModalDialog, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Tabla de Retención Documental y matriz RBAC">
      <app-page-header
        eyebrow="Archivo General · Acuerdo 042 de 2002 & Manual EI-MA-001"
        title="TRD y permisos"
        description="Parametrización de la Serie 10 (Registros Calificados), tiempos de retención y control de acceso por roles."
      >
        @if (activeTab() === 'trd') {
          <button actions class="primary-action" type="button" (click)="subModalOpen.set(true)">
            <mat-icon class="mat-ico">add</mat-icon>
            Nueva serie / subserie
          </button>
        } @else {
          <button actions class="primary-action" type="button" (click)="roleModalOpen.set(true)">
            <mat-icon class="mat-ico">admin_panel_settings</mat-icon>
            Asignar rol
          </button>
        }
      </app-page-header>

      <div class="tabs">
        <button type="button" [class.active]="activeTab() === 'trd'" (click)="activeTab.set('trd')">
          Tabla de Retención Documental (Serie 10)
        </button>
        <button type="button" [class.active]="activeTab() === 'rbac'" (click)="activeTab.set('rbac')">
          Roles y permisos (RBAC)
        </button>
      </div>

      @if (activeTab() === 'trd') {
        <div class="trd-layout">
          <article class="panel tree">
            <div class="tree-root">
              <span>10</span>
              <strong>Registros Calificados de Programas Académicos</strong>
              <app-status-badge [label]="store.trdSubseries().length + ' subseries'" tone="blue" />
            </div>

            @for (sub of store.trdSubseries(); track sub.code) {
              <button
                type="button"
                class="tree-child"
                [class.selected]="selectedCode() === sub.code"
                (click)="selectedCode.set(sub.code)"
              >
                <span>{{ sub.code }}</span>
                <p>
                  <strong>{{ sub.name }}</strong>
                  <small>Gestión: {{ sub.retentionGestion }} años · Central: {{ sub.retentionCentral }} años · {{ sub.disposition }}</small>
                </p>
                <mat-icon class="mat-ico text-slate-400">chevron_right</mat-icon>
              </button>
            }
          </article>

          @if (selectedSubseries(); as sub) {
            <article class="panel trd-detail">
              <app-status-badge [label]="'Subserie ' + sub.code" tone="blue" />
              <h2>{{ sub.name }}</h2>

              <div class="detail-field">
                <span>Retención Archivo de Gestión</span>
                <strong>{{ sub.retentionGestion }} años</strong>
              </div>
              <div class="detail-field">
                <span>Retención Archivo Central</span>
                <strong>{{ sub.retentionCentral }} años</strong>
              </div>
              <div class="detail-field">
                <span>Disposición final</span>
                <app-status-badge [label]="sub.disposition" tone="green" />
              </div>
              <div class="detail-field">
                <span>Formatos admitidos</span>
                <strong class="mono text-xs">{{ sub.extensions }}</strong>
              </div>

              <div class="trd-types">
                <small>Tipos documentales autorizados</small>
                @for (t of sub.types; track t) {
                  <span>{{ t }}</span>
                }
              </div>

              <div class="path-preview">
                <small>Ejemplo de nomenclatura TRD generada</small>
                <code class="mono">{{ sub.example }}</code>
              </div>

              @if (sub.code === '10.05') {
                <div class="nomenclature-note">
                  <mat-icon class="mat-ico">auto_awesome_motion</mat-icon>
                  <div>
                    <strong>Autoclasificación de Autoevaluación</strong>
                    <span>Todo informe o plan cargado desde el tablero de Autoevaluación hereda automáticamente la subserie 10.05 y disposición de Conservación total.</span>
                  </div>
                </div>
              }
            </article>
          }
        </div>
      } @else {
        <article class="panel rbac-panel">
          <div class="panel-head">
            <div>
              <h2>Matriz Institucional de Roles y Permisos (RBAC)</h2>
              <p>Reglas aplicadas tanto en la interfaz Angular como en el middleware ASP.NET Core (.NET 10)</p>
            </div>
          </div>

          <div class="rbac-grid rbac-head">
            <span>Rol institucional</span>
            <span>Programas</span>
            <span>Documentos</span>
            <span>Aprobar / Devolver</span>
            <span>TRD</span>
            <span>Cierre FUID</span>
            <span>Alcance</span>
          </div>

          @for (row of store.rbacMatrix(); track row.role) {
            <div class="rbac-grid">
              <strong>{{ row.role }}</strong>
              <span [class]="row.programs === 'Sí' ? 'permission-yes' : 'permission-no'">{{ row.programs }}</span>
              <span>{{ row.documents }}</span>
              <span [class]="row.approve === 'Sí' ? 'permission-yes' : 'permission-no'">{{ row.approve }}</span>
              <span [class]="row.trd === 'Sí' ? 'permission-yes' : 'permission-no'">{{ row.trd }}</span>
              <span [class]="row.closure === 'Sí' ? 'permission-yes' : 'permission-no'">{{ row.closure }}</span>
              <app-status-badge [label]="row.scope" tone="blue" />
            </div>
          }
        </article>
      }
    </section>

    <app-modal-dialog
      [open]="subModalOpen()"
      eyebrow="Parametrización TRD"
      title="Agregar subserie a Serie 10"
      (closed)="subModalOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="subForm" (ngSubmit)="submitSubseries()">
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Código subserie *</span>
            <input class="date-input" formControlName="code" placeholder="10.06" />
          </label>
          <label class="select-label">
            <span>Disposición final *</span>
            <select formControlName="disposition">
              <option value="Conservación total">Conservación total</option>
              <option value="Selección">Selección</option>
            </select>
          </label>
        </div>
        <label class="select-label">
          <span>Nombre de la subserie *</span>
          <input class="date-input" formControlName="name" placeholder="Ej: Convenios de prácticas académicas" />
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Retención gestión (años)</span>
            <input class="date-input" type="number" formControlName="retentionGestion" />
          </label>
          <label class="select-label">
            <span>Retención central (años)</span>
            <input class="date-input" type="number" formControlName="retentionCentral" />
          </label>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="subModalOpen.set(false)">Cancelar</button>
          <button class="primary-action" type="submit" [disabled]="subForm.invalid || saving()">Guardar subserie</button>
        </div>
      </form>
    </app-modal-dialog>

    <app-modal-dialog
      [open]="roleModalOpen()"
      eyebrow="Seguridad Institucional RBAC"
      title="Agregar perfil a la matriz"
      (closed)="roleModalOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="roleForm" (ngSubmit)="submitRole()">
        <label class="select-label">
          <span>Nombre del rol *</span>
          <input class="date-input" formControlName="role" placeholder="Ej: Par Evaluador Interno" />
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Permiso documentos *</span>
            <input class="date-input" formControlName="documents" />
          </label>
          <label class="select-label">
            <span>Alcance jurisdiccional *</span>
            <select formControlName="scope">
              <option value="Territorial">Territorial</option>
              <option value="Nacional">Nacional</option>
              <option value="Asignado">Asignado</option>
            </select>
          </label>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Aprobar / Devolver</span>
            <select formControlName="approve">
              <option value="Sí">Sí</option>
              <option value="No">No</option>
            </select>
          </label>
          <label class="select-label">
            <span>Cierre FUID</span>
            <select formControlName="closure">
              <option value="No">No</option>
              <option value="Sí">Sí</option>
            </select>
          </label>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="roleModalOpen.set(false)">Cancelar</button>
          <button class="primary-action" type="submit" [disabled]="roleForm.invalid || saving()">Registrar rol</button>
        </div>
      </form>
    </app-modal-dialog>
  `,
})
/** Administra la consulta y parametrización TRD y la matriz institucional RBAC. */
export class TrdPage {
  readonly store = inject(SgdrcStore);
  private readonly fb = inject(FormBuilder);

  readonly activeTab = signal<'trd' | 'rbac'>('trd');
  readonly selectedCode = signal('10.01');
  readonly subModalOpen = signal(false);
  readonly roleModalOpen = signal(false);
  readonly saving = signal(false);

  readonly subForm = this.fb.nonNullable.group({
    code: ['10.06', Validators.required],
    name: ['', [Validators.required, Validators.minLength(4)]],
    retentionGestion: [5, Validators.required],
    retentionCentral: [10, Validators.required],
    disposition: ['Conservación total', Validators.required],
  });

  readonly roleForm = this.fb.nonNullable.group({
    role: ['', [Validators.required, Validators.minLength(4)]],
    documents: ['Consultar / comentar', Validators.required],
    approve: ['No', Validators.required],
    closure: ['No', Validators.required],
    scope: ['Territorial', Validators.required],
  });

  readonly selectedSubseries = computed(
    () =>
      this.store.trdSubseries().find((s) => s.code === this.selectedCode()) ??
      this.store.trdSubseries()[0],
  );

  /** Valida y registra una subserie TRD; la selecciona al completar el alta. */
  async submitSubseries(): Promise<void> {
    if (this.subForm.invalid) return;
    this.saving.set(true);
    try {
      const v = this.subForm.getRawValue();
      const ok = await this.store.addTrdSubseries({
        code: v.code.trim(),
        name: v.name.trim(),
        retentionGestion: Number(v.retentionGestion),
        retentionCentral: Number(v.retentionCentral),
        disposition: v.disposition,
      });
      if (ok) {
        this.selectedCode.set(v.code.trim());
        this.subModalOpen.set(false);
      }
    } finally {
      this.saving.set(false);
    }
  }

  /** Valida y registra un rol institucional con los permisos ingresados. */
  async submitRole(): Promise<void> {
    if (this.roleForm.invalid) return;
    this.saving.set(true);
    try {
      const v = this.roleForm.getRawValue();
      const ok = await this.store.addRbacRole({
        role: v.role.trim(),
        programs: 'Sí',
        documents: v.documents.trim(),
        approve: v.approve,
        trd: 'No',
        closure: v.closure,
        scope: v.scope,
      });
      if (ok) {
        this.roleModalOpen.set(false);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
