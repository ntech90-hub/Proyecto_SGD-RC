import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { DocumentPreviewCard, PreviewMetaRow } from '../components/document-preview-card';
import { StatusBadge } from '../components/status-badge';
import { ReviewItem } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-review-page',
  imports: [MatIconModule, PageHeader, ModalDialog, DocumentPreviewCard, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Bandeja de revisión y avales">
      <app-page-header
        eyebrow="Flujo de Aprobación Multietapa"
        title="Bandeja de revisión"
        description="Validación territorial, aval técnico de entornos virtuales y promoción a versión oficial v1.0."
      >
        <div actions class="pending-count">
          <strong>{{ store.pendingReviewsCount() }}</strong>
          <span>Pendientes de decisión</span>
        </div>
      </app-page-header>

      <div class="review-role-banner">
        <span>
          <mat-icon class="mat-ico">{{ store.currentUser().canApprove ? 'verified_user' : 'info' }}</mat-icon>
        </span>
        <div>
          <small>Perfil activo en sesión</small>
          <strong>{{ store.currentUser().roleName }} · {{ store.currentUser().fullName }}</strong>
          <p>{{ store.currentUser().scopeDescription }}</p>
        </div>
      </div>

      <div class="review-layout">
        <div class="review-list">
          @for (item of store.reviewItems(); track item.id) {
            <article class="review-card" [class.review-card-complete]="item.status !== 'Pendiente'">
              <div class="review-file">
                <div class="file-icon">PDF</div>
                <div class="flex-1">
                  <div class="review-card-badges">
                    <app-status-badge [label]="'Prioridad ' + item.priority" />
                    <app-status-badge [label]="item.status" />
                  </div>
                  <h2>{{ item.title }}</h2>
                  <p>{{ item.program }} · <span class="mono">{{ item.filename }}</span></p>
                </div>
              </div>

              <div class="review-meta">
                <span>
                  <small>Autor / Envío</small>
                  <strong>{{ item.author }} · {{ item.sent }}</strong>
                </span>
                <span>
                  <small>Etapa actual</small>
                  <strong>{{ item.step }} ({{ item.version }})</strong>
                </span>
                <span>
                  <small>Territorial</small>
                  <strong>{{ item.region }} · {{ item.pages }} págs.</strong>
                </span>
              </div>

              <div class="review-actions">
                <span>{{ commentsCount(item.id) }} observación(es) registrada(s)</span>
                <button class="review-preview-button" type="button" (click)="openReviewModal(item)">
                  <mat-icon class="mat-ico">rate_review</mat-icon>
                  Revisar y decidir
                </button>
              </div>
            </article>
          }
        </div>

        <aside class="workflow-panel">
          <h2>Ruta de aprobación</h2>
          <p>Secuencia obligatoria de control previo a radicación SACES</p>

          @for (step of workflowSteps; track step.title; let idx = $index) {
            <div class="workflow-step" [class.done]="idx < 2" [class.current]="idx === 2">
              <span>{{ idx < 2 ? '✓' : idx + 1 }}</span>
              <div>
                <strong>{{ step.title }}</strong>
                <small>{{ step.detail }}</small>
              </div>
            </div>
          }
        </aside>
      </div>
    </section>

    <app-modal-dialog
      [open]="!!activeReview()"
      [eyebrow]="'Revisión y Aval Institucional · ' + (activeReview()?.step ?? '')"
      [title]="activeReview()?.title ?? ''"
      [subtitle]="activeReview() ? activeReview()!.filename + ' · ' + activeReview()!.version + ' · ' + activeReview()!.region : ''"
      [monoSubtitle]="true"
      panelClass="review-document-modal"
      (closed)="activeReviewId.set(null)"
    >
      @if (activeReview(); as rev) {
        <div class="review-document-body">
          <div class="pdf-workspace">
            <div class="pdf-toolbar">
              <span class="text-xs font-bold text-slate-700">{{ rev.program }} · {{ rev.pages }} páginas</span>
              <app-status-badge [label]="rev.status" />
            </div>
            <app-document-preview-card
              [headerLabel]="'Evaluación Documental · ' + rev.version"
              [eyebrow]="rev.region + ' · ' + rev.step"
              [title]="rev.title"
              [subtitle]="'Remitido por ' + rev.author + ' (' + rev.sent + ')'"
              metaHeading="Datos de validación en revisión"
              [metadata]="reviewMeta()"
              sectionHeading="Resumen de verificación previa"
              [bodyText]="'Documento sometido a revisión en la etapa ' + rev.step + ' dentro del flujo SGDRC. Cualquier devolución exige observación motivada mínima de 15 caracteres para trazabilidad de auditoría. La aprobación definitiva promueve automáticamente el folio a versión oficial v1.0.'"
              footerText="SGDRC — ESAP · Flujo de Aprobación Controlado"
            />
          </div>

          <aside class="review-decision-panel">
            <div class="p-3 rounded border border-slate-200 bg-slate-50 text-xs">
              <strong class="block text-slate-800">Permisos del perfil actual</strong>
              <span class="text-slate-600">{{ store.currentUser().roleName }}</span>
              @if (!store.currentUser().canApprove) {
                <p class="text-red-700 font-bold mt-1">
                  Tu rol actual es de consulta/edición y no puede aprobar ni devolver documentos. Cambia de rol en la barra superior para probar el flujo.
                </p>
              }
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-black text-slate-700" for="review-obs-input">
                Observaciones de revisión (mín. 15 caracteres para devolver)
              </label>
              <textarea
                id="review-obs-input"
                rows="4"
                class="w-full border border-slate-300 rounded p-2 text-xs"
                placeholder="Describe ajustes requeridos o justifica la aprobación..."
                [value]="decisionText()"
                (input)="onDecisionInput($event)"
              ></textarea>
              <div class="flex justify-between text-[11px] text-slate-500">
                <span>Caracteres: {{ decisionText().trim().length }} / 15 mín.</span>
                @if (returnError()) {
                  <span class="text-red-600 font-bold">{{ returnError() }}</span>
                }
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <button
                type="button"
                class="secondary-action w-full"
                [disabled]="decisionText().trim().length < 3 || deciding()"
                (click)="saveCommentOnly(rev.documentId)"
              >
                Guardar comentario sin decidir
              </button>
              <button
                type="button"
                class="danger-action w-full"
                [disabled]="!store.currentUser().canApprove || rev.status !== 'Pendiente' || deciding()"
                (click)="returnDocument(rev.documentId)"
              >
                <mat-icon class="mat-ico">assignment_return</mat-icon>
                Devolver con observaciones
              </button>
              <button
                type="button"
                class="approve-button w-full"
                [disabled]="!store.currentUser().canApprove || rev.status !== 'Pendiente' || deciding()"
                (click)="approveDocument(rev.documentId)"
              >
                <mat-icon class="mat-ico">verified</mat-icon>
                Aprobar documento (v1.0)
              </button>
            </div>

            <div class="border-t border-slate-200 pt-3 flex flex-col gap-2">
              <strong class="text-xs font-black text-slate-800">Historial de observaciones</strong>
              @for (c of commentsFor(rev.documentId); track $index) {
                <div class="p-2 rounded border border-slate-200 bg-slate-50 text-xs">
                  <div class="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>{{ c.author }}</span>
                    <span>{{ c.time }}</span>
                  </div>
                  <p class="text-slate-600 mt-0.5">{{ c.text }}</p>
                </div>
              }
              @if (commentsFor(rev.documentId).length === 0) {
                <p class="text-xs text-slate-400">Sin comentarios previos en esta revisión.</p>
              }
            </div>
          </aside>
        </div>
      }
    </app-modal-dialog>
  `,
})
/** Gestiona la bandeja de revisión, sus comentarios y las decisiones de aval. */
export class ReviewPage {
  readonly store = inject(SgdrcStore);

  readonly workflowSteps = [
    { title: '1. Elaboración docente', detail: 'Carga v0.x bajo TRD' },
    { title: '2. Revisión territorial', detail: 'Validación sede regional' },
    { title: '3. Aval técnico', detail: 'Entornos virtuales / calidad' },
    { title: '4. Archivo central', detail: 'Promoción a v1.0' },
    { title: '5. Cierre FUID', detail: 'Radicación SACES MEN' },
  ];

  readonly activeReviewId = signal<string | null>(null);
  readonly decisionText = signal('');
  readonly returnError = signal('');
  readonly deciding = signal(false);

  readonly activeReview = computed<ReviewItem | null>(() => {
    const id = this.activeReviewId();
    if (!id) return null;
    return this.store.reviewItems().find((r) => r.id === id) ?? null;
  });

  readonly reviewMeta = computed<PreviewMetaRow[]>(() => {
    const rev = this.activeReview();
    if (!rev) return [];
    return [
      { label: 'Archivo TRD', value: rev.filename, mono: true },
      { label: 'Programa', value: rev.program },
    ];
  });

  /** Devuelve los comentarios asociados a un documento en revisión. */
  commentsFor(reviewId: string) {
    return this.store.reviewComments()[reviewId] ?? [];
  }

  /** Cuenta las observaciones asociadas al documento. */
  commentsCount(reviewId: string): number {
    return this.commentsFor(reviewId).length;
  }

  /** Abre el detalle de revisión y limpia los datos temporales de decisión. */
  openReviewModal(item: ReviewItem): void {
    this.activeReviewId.set(item.id);
    this.decisionText.set('');
    this.returnError.set('');
  }

  /** Actualiza el texto de decisión y limpia el error de devolución previo. */
  onDecisionInput(event: Event): void {
    this.decisionText.set((event.target as HTMLTextAreaElement).value);
    this.returnError.set('');
  }

  /** Guarda una observación sin aprobar ni devolver el documento. */
  async saveCommentOnly(documentId: string): Promise<void> {
    const text = this.decisionText().trim();
    if (text.length < 3) return;
    this.deciding.set(true);
    try {
      await this.store.addReviewComment(documentId, text);
      this.decisionText.set('');
    } finally {
      this.deciding.set(false);
    }
  }

  /** Devuelve el documento al responsable con la observación requerida. */
  async returnDocument(documentId: string): Promise<void> {
    this.deciding.set(true);
    try {
      const res = await this.store.decideReview(documentId, 'devuelto', this.decisionText());
      if (!res.ok) {
        this.returnError.set(res.error ?? 'Escribe mínimo 15 caracteres.');
        return;
      }
      this.activeReviewId.set(null);
    } finally {
      this.deciding.set(false);
    }
  }

  /** Envía la decisión de aprobación y cierra el detalle cuando se confirma. */
  async approveDocument(documentId: string): Promise<void> {
    this.deciding.set(true);
    try {
      const res = await this.store.decideReview(documentId, 'aprobado', this.decisionText());
      if (res.ok) {
        this.activeReviewId.set(null);
      }
    } finally {
      this.deciding.set(false);
    }
  }
}
