import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PageHeader } from '../components/page-header';
import { ModalDialog } from '../components/modal-dialog';
import { DocumentPreviewCard, PreviewMetaRow } from '../components/document-preview-card';
import { StatusBadge } from '../components/status-badge';
import { DocumentItem } from '../models/sgdrc.models';
import { SgdrcStore } from '../services/sgdrc-store';

@Component({
  selector: 'app-documents-page',
  imports: [MatIconModule, ReactiveFormsModule, PageHeader, ModalDialog, DocumentPreviewCard, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Repositorio documental">
      <app-page-header
        eyebrow="Repositorio Institucional SMB · Nomenclatura TRD"
        title="Documentos del expediente"
        description="Carga atómica hasta 250 MB, verificación SHA-256, control de bloqueo Check-out/Check-in y visor versionado."
      >
        <button
          actions
          class="primary-action"
          type="button"
          [disabled]="!store.currentUser().canUpload"
          (click)="openUpload()"
        >
          <mat-icon class="mat-ico">upload_file</mat-icon>
          Cargar documento
        </button>
      </app-page-header>

      <div class="context-banner">
        <div>
          <mat-icon class="mat-ico">folder_shared</mat-icon>
          <span>
            <small>Expediente activo</small>
            <strong>{{ activeExpediente().code }} · {{ activeExpediente().programName }} ({{ activeExpediente().region }})</strong>
          </span>
        </div>
        <select
          class="date-input"
          aria-label="Cambiar expediente activo"
          [value]="store.selectedExpedienteCode()"
          (change)="onExpedienteSwitch($event)"
        >
          @for (exp of store.expedientes(); track exp.code) {
            <option [value]="exp.code">{{ exp.code }} · {{ exp.programName }}</option>
          }
        </select>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <mat-icon class="mat-ico">search</mat-icon>
          <input
            type="text"
            placeholder="Buscar por título, nombre TRD o responsable..."
            [value]="query()"
            (input)="onQuery($event)"
          />
        </div>
        <select aria-label="Filtrar por estado" [value]="statusFilter()" (change)="onStatusFilter($event)">
          <option value="Todos">Todos los estados</option>
          <option value="Borrador">Borrador</option>
          <option value="En revisión">En revisión</option>
          <option value="Devuelto">Devuelto</option>
          <option value="Aprobado">Aprobado</option>
          <option value="Archivado">Archivado</option>
        </select>
        <select aria-label="Filtrar por subserie" [value]="subseriesFilter()" (change)="onSubseriesFilter($event)">
          <option value="Todas">Todas las subseries TRD</option>
          @for (sub of store.trdSubseries(); track sub.code) {
            <option [value]="sub.code">{{ sub.code }} · {{ sub.name }}</option>
          }
        </select>
      </div>

      <div class="panel document-panel">
        <div class="document-head">
          <span>Documento y nomenclatura TRD</span>
          <span>Versión</span>
          <span>Responsable</span>
          <span>Integridad</span>
          <span>Estado</span>
          <span>Acciones</span>
        </div>

        @for (doc of filteredDocs(); track doc.id) {
          <div class="document-row">
            <button type="button" class="doc-name" (click)="openViewer(doc)">
              <div class="file-icon">F{{ doc.folioNumber }}</div>
              <div>
                <strong>{{ doc.name }}</strong>
                <small class="mono">{{ doc.officialFilename }}</small>
                <small>{{ doc.condition }} · Subserie {{ doc.subseriesCode }} · {{ doc.sizeLabel }}</small>
              </div>
            </button>

            <div>
              <strong class="mono text-sky-900">{{ doc.version }}</strong>
              <small>{{ doc.date }}</small>
            </div>

            <div>
              <strong>{{ doc.owner }}</strong>
              @if (doc.locked) {
                <small class="text-amber-700 font-bold">Check-out: {{ doc.lockedBy }}</small>
              } @else {
                <small>Disponible para edición</small>
              }
            </div>

            <div class="integrity" [title]="doc.sha256">
              <mat-icon class="mat-ico">verified</mat-icon>
              <span>SHA-256</span>
            </div>

            <div>
              <app-status-badge [label]="doc.status" />
            </div>

            <div class="doc-actions">
              <button
                type="button"
                [class.is-locked]="doc.locked"
                [title]="doc.locked ? 'Realizar Check-in (liberar)' : 'Realizar Check-out (bloquear 24h)'"
                (click)="store.toggleLock(doc.id)"
              >
                <mat-icon class="mat-ico">{{ doc.locked ? 'lock' : 'lock_open' }}</mat-icon>
              </button>
              <button
                type="button"
                title="Descargar binario verificado"
                (click)="store.downloadDocument(doc.id, doc.officialFilename)"
              >
                <mat-icon class="mat-ico">download</mat-icon>
              </button>
              <button
                type="button"
                title="Abrir visor versionado"
                (click)="openViewer(doc)"
              >
                <mat-icon class="mat-ico">visibility</mat-icon>
              </button>
              <button
                type="button"
                title="Enviar a revisión"
                [disabled]="doc.locked || doc.status === 'Aprobado' || doc.status === 'Archivado'"
                (click)="store.sendToReview(doc.id)"
              >
                <mat-icon class="mat-ico">send</mat-icon>
              </button>
            </div>
          </div>
        }

        @if (filteredDocs().length === 0) {
          <div class="p-8 text-center text-xs text-slate-500">
            No hay documentos que coincidan con los filtros en {{ activeExpediente().code }}.
          </div>
        }
      </div>

      <div class="security-callout">
        <mat-icon class="mat-ico">shield</mat-icon>
        <div>
          <strong>Política de Custodia ESAP · Almacenamiento Atómico</strong>
          <p>Todo archivo se nombra automáticamente según la TRD vigente, se sella con digest SHA-256 y bloquea su sobrescritura cuando se encuentra en Check-out o aprobado en v1.0.</p>
        </div>
      </div>
    </section>

    <app-modal-dialog
      [open]="uploadOpen()"
      eyebrow="Ingesta Segura · Máx. 250 MB"
      title="Cargar documento al expediente"
      (closed)="uploadOpen.set(false)"
    >
      <form class="p-5 flex flex-col gap-3" [formGroup]="uploadForm" (ngSubmit)="submitUpload()">
        <label class="select-label">
          <span>Título descriptivo del folio *</span>
          <input class="date-input" formControlName="title" placeholder="Ej: Estudio de pertinencia regional" />
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="select-label">
            <span>Subserie TRD *</span>
            <select formControlName="subseriesCode" (change)="onUploadSubseriesChange($event)">
              @for (sub of store.trdSubseries(); track sub.code) {
                <option [value]="sub.code">{{ sub.code }} · {{ sub.name }}</option>
              }
            </select>
          </label>
          <label class="select-label">
            <span>Tipo documental *</span>
            <select formControlName="docTypeCode">
              @for (type of availableDocumentTypes(); track type.id) {
                <option [value]="type.codeAcronym">{{ type.codeAcronym }} · {{ type.name }}</option>
              }
            </select>
          </label>
        </div>
        <label class="select-label">
          <span>Condición Decreto 1330 *</span>
          <input class="date-input" formControlName="conditionLabel" placeholder="Ej: 02. Justificación" />
        </label>
        <label class="select-label">
          <span>Archivo (.pdf, .docx, .xlsx — Máximo 250 MB) *</span>
          <input
            type="file"
            accept=".pdf,.docx,.xlsx"
            class="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-sky-50 file:text-sky-800 file:font-bold"
            (change)="onFilePicked($event)"
          />
        </label>
        @if (fileError()) {
          <p class="login-error">{{ fileError() }}</p>
        }
        <div class="path-preview">
          <small>Nomenclatura TRD generada automáticamente</small>
          <code class="mono">{{ previewFilename() }}</code>
        </div>
        <div class="modal-footer-bar -mx-5 -mb-5 mt-2">
          <button class="secondary-action" type="button" (click)="uploadOpen.set(false)">Cancelar</button>
          <button
            class="primary-action"
            type="submit"
            [disabled]="uploadForm.invalid || !selectedFile() || uploading()"
          >
            <mat-icon class="mat-ico">cloud_upload</mat-icon>
            {{ uploading() ? 'Cargando a API...' : 'Registrar folio' }}
          </button>
        </div>
      </form>
    </app-modal-dialog>

    <app-modal-dialog
      [open]="!!viewerDoc()"
      [eyebrow]="'Visor Documental Versionado · ' + activeExpediente().code"
      [title]="viewerDoc()?.name ?? ''"
      [subtitle]="viewerDoc() ? viewerDoc()!.officialFilename + ' · SHA-256: ' + viewerDoc()!.sha256.slice(0, 20) + '...' : ''"
      [monoSubtitle]="true"
      panelClass="expedient-viewer"
      (closed)="viewerDocId.set(null)"
    >
      @if (viewerDoc(); as doc) {
        <div class="expedient-viewer-body">
          <aside class="expedient-document-nav">
            <small class="block text-[10px] font-black uppercase text-slate-500 px-2 pb-2">
              Documentos del expediente
            </small>
            @for (item of expedienteDocs(); track item.id) {
              <button
                type="button"
                [class.active]="item.id === doc.id"
                (click)="selectViewerDoc(item)"
              >
                <span>{{ item.folioNumber }}</span>
                <div>
                  <strong class="block text-xs truncate">{{ item.name }}</strong>
                  <small class="text-[10px] text-slate-500">{{ item.version }} · {{ item.status }}</small>
                </div>
              </button>
            }
          </aside>

          <div class="expedient-preview">
            <div class="expedient-version-toolbar">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-600">Versión:</span>
                <select [value]="viewerVersion()" (change)="onViewerVersionChange($event)">
                  @for (ver of versionsForDoc(doc.id); track ver.version) {
                    <option [value]="ver.version">{{ ver.version }} · {{ ver.status }} ({{ ver.date }})</option>
                  }
                </select>
              </div>
              <div class="flex gap-2">
                <button class="secondary-action" type="button" (click)="store.downloadDocument(doc.id, doc.officialFilename)">
                  <mat-icon class="mat-ico">download</mat-icon>
                  Descargar
                </button>
                <button class="secondary-action" type="button" (click)="createDraftVersion(doc.id)">
                  <mat-icon class="mat-ico">difference</mat-icon>
                  Crear nueva versión
                </button>
                <button
                  class="primary-action"
                  type="button"
                  [disabled]="doc.locked || doc.status === 'Aprobado'"
                  (click)="sendToReviewFromViewer(doc.id)"
                >
                  <mat-icon class="mat-ico">send</mat-icon>
                  Enviar a revisión
                </button>
              </div>
            </div>

            <app-document-preview-card
              [headerLabel]="activeExpediente().code + ' · Folio #' + doc.folioNumber"
              [eyebrow]="doc.condition + ' · Subserie TRD ' + doc.subseriesCode"
              [title]="doc.name"
              [subtitle]="'Versión seleccionada: ' + viewerVersion() + ' · Responsable: ' + doc.owner"
              [metadata]="viewerPreviewMeta()"
              [bodyText]="viewerPreviewBody()"
            />
          </div>

          <aside class="expedient-comments">
            <div class="flex items-center justify-between">
              <strong class="text-xs font-black text-slate-800">Observaciones versionadas</strong>
              <div class="flex gap-1">
                <button
                  type="button"
                  class="px-2 py-1 text-[10px] rounded border"
                  [class.bg-sky-700]="commentScope() === 'doc'"
                  [class.text-white]="commentScope() === 'doc'"
                  (click)="commentScope.set('doc')"
                >
                  Este doc.
                </button>
                <button
                  type="button"
                  class="px-2 py-1 text-[10px] rounded border"
                  [class.bg-sky-700]="commentScope() === 'all'"
                  [class.text-white]="commentScope() === 'all'"
                  (click)="commentScope.set('all')"
                >
                  Todo exp.
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <textarea
                rows="3"
                class="w-full border border-slate-300 rounded p-2 text-xs"
                placeholder="Agregar observación vinculada a la versión actual..."
                [value]="newComment()"
                (input)="onCommentInput($event)"
              ></textarea>
              <button
                type="button"
                class="primary-action w-full"
                [disabled]="newComment().trim().length < 3"
                (click)="postViewerComment(doc.id)"
              >
                Guardar observación
              </button>
            </div>

            <div class="flex flex-col gap-2 overflow-y-auto">
              @for (c of visibleViewerComments(); track $index) {
                <article class="p-2.5 rounded border border-slate-200 bg-slate-50 text-xs">
                  <div class="flex justify-between items-center mb-1">
                    <strong class="text-slate-800">{{ c.author }}</strong>
                    <app-status-badge [label]="c.version" tone="blue" />
                  </div>
                  <p class="text-slate-600">{{ c.text }}</p>
                  <small class="text-[10px] text-slate-400 block mt-1">{{ c.role }} · {{ c.time }}</small>
                </article>
              }
            </div>
          </aside>
        </div>
      }
    </app-modal-dialog>
  `,
})
/** Gestiona el repositorio documental, la carga, el visor, las versiones y los comentarios. */
export class DocumentsPage {
  readonly store = inject(SgdrcStore);
  private readonly fb = inject(FormBuilder);

  readonly query = signal('');
  readonly statusFilter = signal('Todos');
  readonly subseriesFilter = signal('Todas');

  readonly uploadOpen = signal(false);
  readonly selectedFile = signal<File | null>(null);
  readonly fileError = signal('');
  readonly uploading = signal(false);

  readonly viewerDocId = signal<string | null>(null);
  readonly viewerVersion = signal('');
  readonly commentScope = signal<'doc' | 'all'>('doc');
  readonly newComment = signal('');

  readonly uploadForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(4)]],
    subseriesCode: ['10.01', Validators.required],
    docTypeCode: ['01', Validators.required],
    conditionLabel: ['01. Denominación', Validators.required],
  });
  readonly uploadSubseriesCode = signal('10.01');

  readonly availableDocumentTypes = computed(() =>
    this.store.trdSubseries().find((subseries) => subseries.code === this.uploadSubseriesCode())?.documentTypes ?? [],
  );

  readonly activeExpediente = computed(
    () =>
      this.store.expedientes().find((e) => e.code === this.store.selectedExpedienteCode()) ??
      this.store.expedientes()[0],
  );

  readonly expedienteDocs = computed(() =>
    this.store.documents().filter((d) => d.expedienteCode === this.activeExpediente().code),
  );

  readonly filteredDocs = computed(() => {
    const q = this.query().trim().toLowerCase();
    const st = this.statusFilter();
    const sub = this.subseriesFilter();
    return this.expedienteDocs().filter((d) => {
      if (st !== 'Todos' && d.status !== st) return false;
      if (sub !== 'Todas' && d.subseriesCode !== sub) return false;
      if (q && !`${d.name} ${d.officialFilename} ${d.owner} ${d.condition}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  readonly viewerDoc = computed<DocumentItem | null>(() => {
    const id = this.viewerDocId();
    if (!id) return null;
    return this.store.documents().find((d) => d.id === id) ?? null;
  });

  readonly activeVersionMeta = computed(() => {
    const doc = this.viewerDoc();
    if (!doc) return null;
    return this.versionsForDoc(doc.id).find((v) => v.version === this.viewerVersion()) ?? null;
  });

  readonly viewerPreviewMeta = computed<PreviewMetaRow[]>(() => {
    const doc = this.viewerDoc();
    if (!doc) return [];
    const ver = this.activeVersionMeta();
    return [
      { label: 'Archivo TRD', value: doc.officialFilename, mono: true },
      { label: 'Estado documental', value: ver?.status || doc.status },
      { label: 'Control de cambios', value: ver?.changes || 'Versión institucional consolidada' },
      { label: 'Huella SHA-256', value: `${(ver?.sha256 || doc.sha256).slice(0, 24)}...`, mono: true },
    ];
  });

  readonly viewerPreviewBody = computed(() => {
    const doc = this.viewerDoc();
    const exp = this.activeExpediente();
    if (!doc) return '';
    return `El presente documento soporta la condición de calidad ${doc.condition} para el programa ${exp.programName} (SNIES ${exp.snies}) en la jurisdicción ${exp.region}, conforme a los lineamientos del Decreto 1330 de 2019 y el Manual de Gestión Documental ESAP EI-MA-001.`;
  });

  readonly visibleViewerComments = computed(() => {
    const doc = this.viewerDoc();
    if (!doc) return [];
    const list = this.store.expedientComments();
    if (this.commentScope() === 'all') return list;
    return list.filter((c) => c.documentId === doc.id);
  });

  readonly previewFilename = computed(() => {
    const exp = this.activeExpediente();
    const v = this.uploadForm.getRawValue();
    const file = this.selectedFile();
    const ext = file ? file.name.split('.').pop() || 'pdf' : 'pdf';
    return this.store.buildTrdFilename({
      territorialCode: '01',
      snies: exp.snies,
      seriesCode: '10',
      subseriesCode: v.subseriesCode,
      docTypeCode: v.docTypeCode,
      year: 2026,
      version: 'v0.1',
      extension: ext,
    });
  });

  /** Obtiene la lista de versiones conocidas para un documento. */
  versionsForDoc(docId: string) {
    return this.store.documentVersions()[docId] ?? [];
  }

  /** Cambia el expediente activo del repositorio. */
  onExpedienteSwitch(event: Event): void {
    this.store.selectedExpedienteCode.set((event.target as HTMLSelectElement).value);
  }

  /** Actualiza la búsqueda local del repositorio documental. */
  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Actualiza el filtro por estado documental. */
  onStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Actualiza el filtro por subserie TRD. */
  onSubseriesFilter(event: Event): void {
    this.subseriesFilter.set((event.target as HTMLSelectElement).value);
  }

  /** Cambia la subserie de carga y selecciona su primer tipo documental disponible. */
  onUploadSubseriesChange(event: Event): void {
    const subseriesCode = (event.target as HTMLSelectElement).value;
    this.uploadSubseriesCode.set(subseriesCode);
    const firstType = this.store.trdSubseries().find((subseries) => subseries.code === subseriesCode)?.documentTypes?.[0];
    this.uploadForm.controls.docTypeCode.setValue(firstType?.codeAcronym ?? '');
  }

  /** Prepara el formulario de carga con una subserie y tipo válidos y abre el diálogo. */
  openUpload(): void {
    this.fileError.set('');
    this.selectedFile.set(null);

    const subseries = this.store.trdSubseries().find((item) => item.code === this.uploadForm.controls.subseriesCode.value)
      ?? this.store.trdSubseries()[0];
    if (subseries) {
      this.uploadForm.controls.subseriesCode.setValue(subseries.code);
      this.uploadSubseriesCode.set(subseries.code);
      const currentType = subseries.documentTypes?.find((type) => type.codeAcronym === this.uploadForm.controls.docTypeCode.value);
      this.uploadForm.controls.docTypeCode.setValue(currentType?.codeAcronym ?? subseries.documentTypes?.[0]?.codeAcronym ?? '');
    }

    this.uploadOpen.set(true);
  }

  /** Valida el archivo seleccionado, incluido el límite institucional de tamaño. */
  onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.fileError.set('');
    if (!file) {
      this.selectedFile.set(null);
      return;
    }
    const maxBytes = 250 * 1024 * 1024;
    if (file.size > maxBytes) {
      this.fileError.set('El archivo supera el límite institucional de 250 MB.');
      this.selectedFile.set(null);
      return;
    }
    this.selectedFile.set(file);
  }

  /** Envía el documento validado y limpia el formulario cuando la carga se completa. */
  async submitUpload(): Promise<void> {
    const file = this.selectedFile();
    if (this.uploadForm.invalid || !file) return;
    this.uploading.set(true);
    try {
      const v = this.uploadForm.getRawValue();
      const uploaded = await this.store.uploadDocument({
        expedienteCode: this.activeExpediente().code,
        title: v.title.trim(),
        subseriesCode: v.subseriesCode,
        docTypeCode: v.docTypeCode,
        conditionLabel: v.conditionLabel.trim(),
        file,
      });
      if (uploaded) {
        this.uploadOpen.set(false);
        this.uploadForm.reset({
          title: '',
          subseriesCode: '10.01',
          docTypeCode: '01',
          conditionLabel: '01. Denominación',
        });
        this.uploadSubseriesCode.set('10.01');
      }
    } finally {
      this.uploading.set(false);
    }
  }

  /** Abre el visor en el documento y en su versión actual. */
  openViewer(doc: DocumentItem): void {
    this.viewerDocId.set(doc.id);
    this.viewerVersion.set(doc.version);
  }

  /** Cambia el documento activo del visor y carga su versión actual. */
  selectViewerDoc(doc: DocumentItem): void {
    this.viewerDocId.set(doc.id);
    this.viewerVersion.set(doc.version);
  }

  /** Cambia la versión del documento mostrada por el visor. */
  onViewerVersionChange(event: Event): void {
    this.viewerVersion.set((event.target as HTMLSelectElement).value);
  }

  /** Actualiza el texto de la observación que se agregará al historial. */
  onCommentInput(event: Event): void {
    this.newComment.set((event.target as HTMLTextAreaElement).value);
  }

  /** Guarda el comentario asociado al documento y a la versión visible. */
  async postViewerComment(docId: string): Promise<void> {
    const text = this.newComment().trim();
    if (text.length < 3) return;
    await this.store.addExpedientComment(docId, this.viewerVersion(), text);
    this.newComment.set('');
  }

  /** Crea un borrador de versión y selecciona la etiqueta nueva en el visor. */
  async createDraftVersion(docId: string): Promise<void> {
    const v = await this.store.createNewVersion(docId);
    if (v) this.viewerVersion.set(v);
  }

  /** Envía desde el visor el documento activo a la bandeja de revisión. */
  async sendToReviewFromViewer(docId: string): Promise<void> {
    await this.store.sendToReview(docId);
  }
}
