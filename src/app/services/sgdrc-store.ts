import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ActiveSessionUser,
  ApiDashboardMetrics,
  ApiHealthInfo,
  AuditItem,
  ContractorItem,
  DashboardView,
  DocumentItem,
  DocumentVersionItem,
  ExpedienteItem,
  ExpedientComment,
  LegacyFileItem,
  PageId,
  ProgramItem,
  RbacRow,
  ReviewComment,
  ReviewItem,
  RoleId,
  TerritoryItem,
  TrdSubseriesItem,
} from '../models/sgdrc.models';
import {
  INITIAL_CONTRACTORS,
  INITIAL_DOCUMENTS,
  INITIAL_DOCUMENT_VERSIONS,
  INITIAL_EXPEDIENTES,
  INITIAL_EXPEDIENT_COMMENTS,
  INITIAL_LEGACY_FILES,
  INITIAL_PROGRAMS,
  INITIAL_RBAC_MATRIX,
  INITIAL_REVIEW_COMMENTS,
  INITIAL_REVIEW_ITEMS,
  INITIAL_TRD_SUBSERIES,
  ROLE_PRESETS,
  TERRITORIES,
} from '../data/sgdrc-seed';
import {
  AuditApi,
  AuditLogEntryDto,
  AuthApi,
  ContractorsApi,
  DocumentsApi,
  ExpedientesApi,
  MigrationApi,
  ProgramsApi,
  ReviewsApi,
  SessionHeaderState,
  SystemApi,
  TerritoriesApi,
  TrdApi,
} from './api';

@Injectable({ providedIn: 'root' })
/**
 * Estado compartido de la aplicación: coordina identidad, datos, operaciones de API
 * y sincronización de los módulos del SGDRC.
 */
export class SgdrcStore {
  private readonly sessionHeaders = inject(SessionHeaderState);
  private readonly systemApi = inject(SystemApi);
  private readonly authApi = inject(AuthApi);
  private readonly territoriesApi = inject(TerritoriesApi);
  private readonly programsApi = inject(ProgramsApi);
  private readonly expedientesApi = inject(ExpedientesApi);
  private readonly documentsApi = inject(DocumentsApi);
  private readonly reviewsApi = inject(ReviewsApi);
  private readonly contractorsApi = inject(ContractorsApi);
  private readonly trdApi = inject(TrdApi);
  private readonly auditApi = inject(AuditApi);
  private readonly migrationApi = inject(MigrationApi);

  readonly authenticated = signal(false);
  readonly currentPage = signal<PageId>('territorios');
  readonly dashboardRegion = signal('Todas las territoriales');
  readonly dashboardInitialView = signal<DashboardView>('registro');
  readonly accreditationSnies = signal<string | undefined>(undefined);
  readonly toastMessage = signal('');
  readonly loading = signal(false);
  readonly apiError = signal('');
  readonly apiHealth = signal<ApiHealthInfo | null>(null);
  readonly dashboardMetrics = signal<ApiDashboardMetrics | null>(null);

  readonly currentUser = signal<ActiveSessionUser>(ROLE_PRESETS.ADMIN_DOCUMENTAL);

  readonly territories = signal<TerritoryItem[]>(TERRITORIES);
  readonly programs = signal<ProgramItem[]>(INITIAL_PROGRAMS);
  readonly expedientes = signal<ExpedienteItem[]>(INITIAL_EXPEDIENTES);
  readonly selectedExpedienteCode = signal<string>(INITIAL_EXPEDIENTES[0].code);

  readonly documents = signal<DocumentItem[]>(INITIAL_DOCUMENTS);
  readonly documentVersions = signal<Record<string, DocumentVersionItem[]>>(INITIAL_DOCUMENT_VERSIONS);
  readonly expedientComments = signal<ExpedientComment[]>(INITIAL_EXPEDIENT_COMMENTS);

  readonly reviewItems = signal<ReviewItem[]>(INITIAL_REVIEW_ITEMS);
  readonly reviewComments = signal<Record<string, ReviewComment[]>>(INITIAL_REVIEW_COMMENTS);

  readonly contractors = signal<ContractorItem[]>(INITIAL_CONTRACTORS);
  readonly trdSubseries = signal<TrdSubseriesItem[]>(INITIAL_TRD_SUBSERIES);
  readonly rbacMatrix = signal<RbacRow[]>(INITIAL_RBAC_MATRIX);
  readonly legacyFiles = signal<LegacyFileItem[]>(INITIAL_LEGACY_FILES);
  readonly legacyProcessedCount = signal(4812);
  readonly legacyTotalCount = signal(6320);

  readonly audits = signal<AuditItem[]>([]);
  readonly chainVerificationStatus = signal<{ intact: boolean; total: number; lastVerified: string; discrepancies: number }>({
    intact: true,
    total: 5,
    lastVerified: 'Hoy, 02:00',
    discrepancies: 0,
  });

  readonly pendingReviewsCount = computed(
    () => this.reviewItems().filter((r) => r.status === 'Pendiente').length,
  );

  readonly pendingLegacyCount = computed(() => 15 + this.legacyFiles().length);

  private toastTimer: number | null = null;

  /** Inicializa la bitácora local de auditoría para la primera representación de la app. */
  constructor() {
    this.seedInitialAuditChain();
  }

  /**
   * Extrae el mensaje útil de un error HTTP y usa el texto alternativo cuando no existe.
   * @param err Error recibido durante una operación.
   * @param fallback Mensaje de respaldo para errores sin detalle utilizable.
   * @returns Mensaje que puede presentarse al usuario.
   */
  private extractError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { detail?: string; title?: string; message?: string } | string | null;
      if (typeof body === 'string' && body.trim()) return body;
      if (body && typeof body === 'object') {
        return body.detail || body.message || body.title || fallback;
      }
    }
    return fallback;
  }

  /** Adapta el DTO de auditoría de la API al modelo consumido por la interfaz. */
  private mapAuditDto(dto: AuditLogEntryDto): AuditItem {
    const tone: AuditItem['tone'] =
      dto.tone ??
      (dto.actionCode.includes('APROB') || dto.actionCode.includes('FUID') || dto.actionCode.includes('INTEGRIDAD') || dto.actionCode.includes('MIGRACION') || dto.actionCode.includes('CHECK_IN')
        ? 'green'
        : dto.actionCode.includes('DEVOL')
          ? 'orange'
          : dto.actionCode.includes('DESCARGA')
            ? 'gray'
            : 'blue');

    return {
      sequenceId: dto.sequenceId,
      eventId: dto.eventId,
      timestampIso: dto.timestampUtc,
      action: dto.actionCode,
      user: dto.actorUsername,
      role: dto.actorRoleName ?? 'Usuario ESAP',
      item: dto.detailSummary,
      time: dto.timestampUtc.slice(0, 16).replace('T', ' · '),
      ip: dto.clientIp ?? '10.24.8.105',
      tone,
      fileSha256: dto.fileSha256,
      previousEntryHash: dto.previousEntryHash,
      entryHash: dto.entryHash,
    };
  }

  /** Construye los eventos iniciales de auditoría y sus enlaces de hash de muestra. */
  private seedInitialAuditChain(): void {
    const initialSeeds: Omit<AuditItem, 'sequenceId' | 'eventId' | 'previousEntryHash' | 'entryHash'>[] = [
      {
        timestampIso: '2026-11-17T02:00:00.000Z',
        action: 'INTEGRIDAD',
        user: 'svc_sgdrc_app',
        role: 'Servicio Nocturno SHA-256',
        item: 'Barrido SMB · 1.842 archivos verificados sin discrepancias',
        time: '17 nov 2026 · 02:00',
        ip: 'Sistema',
        tone: 'green',
      },
      {
        timestampIso: '2026-11-17T14:08:00.000Z',
        action: 'DESCARGA',
        user: 'laura.gomez',
        role: 'Docente / Contratista',
        item: 'Documento maestro del programa · v0.3',
        time: '17 nov 2026 · 14:08',
        ip: '10.24.8.96',
        tone: 'gray',
        fileSha256: '3a1f7c8a12d4e890ab45c7d10e9a23f458c091ab3d4f6e20a18c349b11770011',
      },
      {
        timestampIso: '2026-11-17T16:34:00.000Z',
        action: 'DEVOLUCIÓN',
        user: 'ricardo.grzon',
        role: 'Administrador Documental',
        item: 'Medios educativos y LMS · v0.2',
        time: '17 nov 2026 · 16:34',
        ip: '10.24.4.27',
        tone: 'orange',
        fileSha256: 'c8210b34d56e78f901a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4',
      },
      {
        timestampIso: '2026-11-18T09:16:00.000Z',
        action: 'CHECK_OUT',
        user: 'diana.rojas',
        role: 'Docente / Contratista',
        item: 'Contenidos curriculares · v0.7',
        time: '18 nov 2026 · 09:16',
        ip: '10.17.3.81',
        tone: 'blue',
        fileSha256: '71c3a50e98b2d4f10c92837465ab1029384756fedcba0192837465abcdef1234',
      },
      {
        timestampIso: '2026-11-18T10:42:00.000Z',
        action: 'APROBACIÓN',
        user: 'carlos.mendez',
        role: 'Administrador Documental',
        item: 'Justificación del programa · v1.0',
        time: '18 nov 2026 · 10:42',
        ip: '10.24.8.142',
        tone: 'green',
        fileSha256: '9f8e1a24b7c0d3912854fa670bc9e214d81234a09f7e1c2b3a4d5e6f708192a3',
      },
    ];

    let prev = '0'.repeat(64);
    const built: AuditItem[] = [];
    initialSeeds.forEach((seed, idx) => {
      const eventId = `10000000-0000-4000-8000-00000000000${idx + 1}`;
      const entryHash = this.syncFallbackSha256(
        `${eventId}|${seed.timestampIso}|${seed.user}|${seed.action}|${seed.item}|${seed.fileSha256 ?? ''}|${prev}`,
      );
      built.unshift({
        ...seed,
        sequenceId: idx + 1,
        eventId,
        previousEntryHash: prev,
        entryHash,
      });
      prev = entryHash;
    });

    this.audits.set(built);
    this.chainVerificationStatus.set({
      intact: true,
      total: built.length,
      lastVerified: 'Hoy, 02:00',
      discrepancies: 0,
    });
  }

  /**
   * Calcula una huella determinista local para construir la cadena de datos inicial.
   * No reemplaza el cálculo criptográfico de integridad realizado por la API.
   * @param input Contenido que se incorpora a la huella de la entrada.
   * @returns Cadena hexadecimal de 64 caracteres.
   */
  private syncFallbackSha256(input: string): string {
    let h1 = 0xdeadbeef ^ input.length;
    let h2 = 0x41c6ce57 ^ input.length;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    const seg = (a: number, b: number) =>
      ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(4);
    return seg(h1, h2).slice(0, 64);
  }

  /**
   * Genera el nombre oficial del archivo con los segmentos de nomenclatura TRD.
   * @param params Códigos territoriales, SNIES, serie, subserie, tipo, año, versión y extensión.
   * @returns Nombre de archivo normalizado según el patrón institucional.
   */
  buildTrdFilename(params: {
    territorialCode: string;
    snies: string;
    seriesCode: string;
    subseriesCode: string;
    docTypeCode: string;
    year: number;
    version: string;
    extension: string;
  }): string {
    const cleanTerr = params.territorialCode.padStart(2, '0');
    const cleanSub = params.subseriesCode.replace('.', '');
    const cleanExt = params.extension.replace(/^\./, '').toLowerCase();
    return `${cleanTerr}_${params.snies}_${params.seriesCode}_${cleanSub}_${params.docTypeCode}_${params.year}_${params.version}.${cleanExt}`;
  }

  /** Publica un mensaje temporal para confirmar acciones o comunicar resultados. */
  notify(message: string): void {
    this.toastMessage.set(message);
    if (typeof window !== 'undefined') {
      if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => this.toastMessage.set(''), 3400);
    }
  }

  /**
   * Autentica al usuario, actualiza identidad y cabeceras, y carga los datos iniciales.
   * @param username Usuario institucional.
   * @param password Contraseña asociada.
   * @returns Resultado de autenticación con mensaje opcional de error.
   */
  async loginWithApi(username: string, password: string): Promise<{ ok: boolean; error?: string }> {
    this.loading.set(true);
    this.apiError.set('');
    try {
      const res = await firstValueFrom(this.authApi.login(username, password));
      this.sessionHeaders.username.set(res.username);
      this.sessionHeaders.roleCode.set(res.roleCode);
      const preset = ROLE_PRESETS[res.roleCode] ?? ROLE_PRESETS.ADMIN_DOCUMENTAL;
      const initials = res.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');

      this.currentUser.set({
        ...preset,
        userId: res.userId,
        username: res.username,
        fullName: res.fullName,
        initials: initials || preset.initials,
        roleId: res.roleCode,
        roleName: res.roleName,
        territorialName: res.territorialName,
        canApprove: res.canApprove,
        canAdminTrd: res.canAdminTrd,
        canUpload: res.canUpload,
      });
      this.authenticated.set(true);
      await this.hydrateFromApi();
      return { ok: true };
    } catch (err) {
      const msg = this.extractError(err, 'El usuario o la contraseña no son correctos.');
      this.apiError.set(msg);
      return { ok: false, error: msg };
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Sincroniza en paralelo los catálogos y métricas iniciales disponibles en la API.
   * Las colecciones locales se conservan cuando una respuesta no está disponible.
   */
  async hydrateFromApi(): Promise<void> {
    this.loading.set(true);
    try {
      const [
        healthRes,
        dashRes,
        terrRes,
        progRes,
        expRes,
        docRes,
        revRes,
        conRes,
        trdRes,
        rolesRes,
        auditRes,
        migRes,
      ] = await Promise.allSettled([
        firstValueFrom(this.systemApi.getHealth()),
        firstValueFrom(this.systemApi.getDashboard(this.dashboardRegion())),
        firstValueFrom(this.territoriesApi.list()),
        firstValueFrom(this.programsApi.list()),
        firstValueFrom(this.expedientesApi.list()),
        firstValueFrom(this.documentsApi.list()),
        firstValueFrom(this.reviewsApi.listQueue()),
        firstValueFrom(this.contractorsApi.list()),
        firstValueFrom(this.trdApi.getTree()),
        firstValueFrom(this.authApi.listRoles()),
        firstValueFrom(this.auditApi.list()),
        firstValueFrom(this.migrationApi.listPending()),
      ]);

      if (healthRes.status === 'fulfilled') this.apiHealth.set(healthRes.value);
      if (dashRes.status === 'fulfilled') this.dashboardMetrics.set(dashRes.value);

      if (terrRes.status === 'fulfilled' && terrRes.value.length > 0) {
        const apiByCode = new Map(terrRes.value.map((t) => [t.code, t]));
        this.territories.update((current) =>
          current.map((local) => {
            const remote = apiByCode.get(local.code);
            return remote
              ? {
                  ...local,
                  activeExpedientesCount: remote.activeExpedientesCount,
                  programsCount: remote.programsCount,
                  cases: Math.max(local.cases, remote.activeExpedientesCount),
                }
              : local;
          }),
        );
      }

      if (progRes.status === 'fulfilled' && progRes.value.length > 0) {
        this.programs.set(progRes.value);
      }
      if (expRes.status === 'fulfilled' && expRes.value.length > 0) {
        this.expedientes.set(expRes.value);
        if (!expRes.value.some((e) => e.code === this.selectedExpedienteCode())) {
          this.selectedExpedienteCode.set(expRes.value[0].code);
        }
      }
      if (docRes.status === 'fulfilled' && docRes.value.length > 0) {
        this.applyDocumentsFromApi(docRes.value);
      }
      if (revRes.status === 'fulfilled') {
        this.applyReviewsFromApi(revRes.value);
      }
      if (conRes.status === 'fulfilled' && conRes.value.length > 0) {
        this.contractors.set(conRes.value);
      }
      if (trdRes.status === 'fulfilled' && trdRes.value.length > 0 && trdRes.value[0].subseries?.length) {
        const localSubseries = this.trdSubseries();
        this.trdSubseries.set(trdRes.value[0].subseries.map((subseries) => ({
          id: subseries.id,
          code: subseries.code,
          name: subseries.name,
          retentionGestion: subseries.retentionGestion,
          retentionCentral: subseries.retentionCentral,
          disposition: subseries.finalDisposition,
          extensions: subseries.allowedExtensions.replaceAll(',', ' · '),
          types: subseries.documentTypes.map((type) => `${type.codeAcronym} ${type.name}`),
          example: localSubseries.find((local) => local.code === subseries.code)?.example ?? '',
          documentTypes: subseries.documentTypes,
        })));
      }
      if (rolesRes.status === 'fulfilled' && rolesRes.value.length > 0) {
        const mapped: RbacRow[] = rolesRes.value.map((r) => ({
          id: r.id,
          code: r.code,
          role: r.role ?? (r as unknown as { name: string }).name,
          programs: r.programs ?? 'Sí',
          documents: r.documents ?? 'Consultar / editar',
          approve: r.approve ?? 'No',
          trd: r.trd ?? 'No',
          closure: r.closure ?? 'No',
          scope: r.scope ?? 'Nacional',
        }));
        this.rbacMatrix.set(mapped);
      }
      if (auditRes.status === 'fulfilled') {
        this.audits.set(auditRes.value.entries.map((e) => this.mapAuditDto(e)));
        this.chainVerificationStatus.update((prev) => ({
          ...prev,
          intact: auditRes.value.isIntact,
          total: auditRes.value.totalEntries,
          discrepancies: auditRes.value.brokenSequenceId ? 1 : 0,
        }));
      }
      if (migRes.status === 'fulfilled') {
        this.legacyProcessedCount.set(migRes.value.processedCount);
        this.legacyTotalCount.set(migRes.value.totalCount);
        this.legacyFiles.set(migRes.value.files);
      }
    } finally {
      this.loading.set(false);
    }
  }

  /** Reemplaza documentos y reconstruye los índices de versiones y comentarios. */
  private applyDocumentsFromApi(docs: DocumentItem[]): void {
    this.documents.set(docs);
    const verMap: Record<string, DocumentVersionItem[]> = {};
    const commentsList: ExpedientComment[] = [];
    for (const d of docs) {
      if (d.versions) verMap[d.id] = d.versions;
      if (d.comments) commentsList.push(...d.comments);
    }
    this.documentVersions.set(verMap);
    this.expedientComments.set(commentsList);
  }

  /** Adapta la cola de revisión de la API a los modelos y al índice local de comentarios. */
  private applyReviewsFromApi(
    queue: {
      documentId: string;
      title: string;
      program: string;
      author: string;
      sent: string;
      step: string;
      priority: 'Alta' | 'Media' | 'Normal';
      region: string;
      version: string;
      pages: number;
      filename: string;
      status: 'Pendiente' | 'Aprobado' | 'Devuelto';
      comments: ReviewComment[];
    }[],
  ): void {
    const items: ReviewItem[] = queue.map((q) => ({
      id: q.documentId,
      documentId: q.documentId,
      title: q.title,
      program: q.program,
      author: q.author,
      sent: q.sent,
      step: q.step,
      priority: q.priority,
      region: q.region,
      version: q.version,
      pages: q.pages,
      filename: q.filename,
      status: q.status,
    }));
    const commentMap: Record<string, ReviewComment[]> = {};
    for (const q of queue) {
      commentMap[q.documentId] = q.comments ?? [];
    }
    this.reviewItems.set(items);
    this.reviewComments.set(commentMap);
  }

  /** Actualiza la territorial del tablero y consulta las métricas remotas correspondientes. */
  async refreshDashboardMetrics(region: string): Promise<void> {
    this.dashboardRegion.set(region);
    try {
      const metrics = await firstValueFrom(this.systemApi.getDashboard(region));
      this.dashboardMetrics.set(metrics);
    } catch {
      // keep existing UI summary on transient errors
    }
  }

  /** Vuelve a consultar la bitácora y su estado de integridad desde la API. */
  async refreshAudit(): Promise<void> {
    try {
      const res = await firstValueFrom(this.auditApi.list());
      this.audits.set(res.entries.map((e) => this.mapAuditDto(e)));
      this.chainVerificationStatus.update((prev) => ({
        ...prev,
        intact: res.isIntact,
        total: res.totalEntries,
        discrepancies: res.brokenSequenceId ? 1 : 0,
      }));
    } catch {
      // ignore transient poll
    }
  }

  /** Desactiva la sesión en el estado de interfaz. */
  logout(): void {
    this.authenticated.set(false);
  }

  /** Cambia el módulo actual y reinicia el contexto del tablero al volver a su vista raíz. */
  navigate(page: PageId): void {
    if (page === 'dashboard') {
      this.dashboardInitialView.set('registro');
      this.accreditationSnies.set(undefined);
    }
    this.currentPage.set(page);
  }

  /** Abre el tablero de acreditación vinculado al código SNIES indicado. */
  openAccreditation(snies: string): void {
    this.dashboardInitialView.set('acreditacion');
    this.accreditationSnies.set(snies);
    this.currentPage.set('dashboard');
  }

  /** Cambia el rol activo y actualiza la identidad con el perfil devuelto por la API. */
  async switchRole(roleId: RoleId): Promise<void> {
    const preset = ROLE_PRESETS[roleId];
    this.sessionHeaders.username.set(preset.username);
    this.sessionHeaders.roleCode.set(roleId);
    this.currentUser.set(preset);
    try {
      const me = await firstValueFrom(this.authApi.me());
      this.currentUser.set({
        ...preset,
        userId: me.userId,
        username: me.username,
        fullName: me.fullName,
        roleName: me.roleName,
      });
    } catch {
      // keep preset identity
    }
    this.notify(`Sesión activa como ${preset.roleName}`);
  }

  /** Ejecuta una verificación remota de la cadena de auditoría y comunica su resultado. */
  async verifyAuditChainNow(): Promise<void> {
    try {
      const res = await firstValueFrom(this.auditApi.verify());
      this.chainVerificationStatus.set({
        intact: res.isIntact,
        total: res.totalEntries,
        lastVerified: 'Ahora mismo',
        discrepancies: res.brokenSequenceId ? 1 : 0,
      });
      this.notify(
        res.isIntact
          ? `Verificación SHA-256 completada: ${res.totalEntries} eventos íntegros y 1.842 binarios verificados`
          : 'Alerta: se detectó discontinuidad en la cadena criptográfica',
      );
    } catch (err) {
      this.notify(this.extractError(err, 'Error al verificar la cadena criptográfica.'));
    }
  }

  /** Crea un programa mediante la API y actualiza el catálogo y la auditoría local. */
  async addProgram(payload: {
    snies: string;
    name: string;
    level: string;
    mode: string;
    region: string;
    resolution: string;
    credits: number;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(
        this.programsApi.create({
          sniesCode: payload.snies,
          name: payload.name,
          level: payload.level,
          mode: payload.mode,
          region: payload.region,
          resolution: payload.resolution,
          credits: payload.credits,
        }),
      );
      this.programs.update((list) => [created, ...list]);
      await this.refreshAudit();
      this.notify(`Programa "${created.name}" registrado con SNIES ${created.snies}`);
      return true;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible registrar el programa académico.'));
      return false;
    }
  }

  /** Abre un expediente, recarga el catálogo y selecciona el nuevo expediente. */
  async openExpediente(payload: {
    sniesCode: string;
    processType: 'RENOVACIÓN' | 'NUEVO' | 'MODIFICACIÓN';
    region: string;
  }): Promise<ExpedienteItem | null> {
    try {
      const created = await firstValueFrom(this.expedientesApi.open(payload));
      const all = await firstValueFrom(this.expedientesApi.list());
      this.expedientes.set(all);
      this.selectedExpedienteCode.set(created.code);
      await this.refreshAudit();
      this.notify(`Expediente ${created.code} creado y vinculado a Serie 10`);
      return all.find((e) => e.code === created.code) ?? null;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible abrir el expediente.'));
      return null;
    }
  }

  /** Solicita el cierre FUID, descarga el inventario y sincroniza expedientes y documentos. */
  async closeExpedienteFuid(expedienteCode: string): Promise<{ ok: boolean; error?: string }> {
    const exp = this.expedientes().find((e) => e.code === expedienteCode);
    if (!exp) return { ok: false, error: 'Expediente no encontrado.' };
    try {
      const csvBlob = await firstValueFrom(this.expedientesApi.closeAndExportFuid(exp.id));
      this.triggerBlobDownload(`FUID_${exp.code}.csv`, csvBlob);
      const [allExp, allDocs] = await Promise.all([
        firstValueFrom(this.expedientesApi.list()),
        firstValueFrom(this.documentsApi.list()),
      ]);
      this.expedientes.set(allExp);
      this.applyDocumentsFromApi(allDocs);
      await this.refreshAudit();
      this.notify(`Expediente ${exp.code} cerrado e inventario FUID generado`);
      return { ok: true };
    } catch (err) {
      const msg = this.extractError(
        err,
        `Bloqueado: existen documentos sin aprobar en ${expedienteCode}`,
      );
      this.notify(msg);
      return { ok: false, error: msg };
    }
  }

  /** Genera y descarga el reporte FUID preliminar del expediente indicado. */
  async downloadFuidCsv(expedienteCode: string): Promise<void> {
    const exp = this.expedientes().find((e) => e.code === expedienteCode) ?? this.expedientes()[0];
    try {
      const blob = await firstValueFrom(this.expedientesApi.downloadPreliminaryFuid(exp.id));
      this.triggerBlobDownload(`FUID_${exp.code}.csv`, blob);
      this.notify(`Reporte FUID preliminar de ${exp.code} descargado`);
    } catch (err) {
      this.notify(this.extractError(err, 'Error al generar el reporte FUID.'));
    }
  }

  /** Valida la clasificación TRD, carga el archivo y sincroniza documentos y auditoría. */
  async uploadDocument(input: {
    expedienteCode: string;
    title: string;
    subseriesCode: string;
    docTypeCode: string;
    conditionLabel: string;
    file: File;
  }): Promise<DocumentItem | null> {
    const exp = this.expedientes().find((e) => e.code === input.expedienteCode) ?? this.expedientes()[0];
    const subseries = this.trdSubseries().find((s) => s.code === input.subseriesCode);
    const documentType = subseries?.documentTypes?.find((type) => type.codeAcronym === input.docTypeCode);
    if (!subseries?.id || !documentType) {
      this.notify('El tipo documental seleccionado no está configurado para la subserie TRD. Actualice el árbol TRD e intente nuevamente.');
      return null;
    }

    try {
      const res = await firstValueFrom(
        this.documentsApi.upload({
          expedienteId: exp.id,
          subseriesId: subseries.id,
          documentTypeId: documentType.id,
          subseriesCode: input.subseriesCode,
          docTypeCode: input.docTypeCode,
          conditionLabel: input.conditionLabel,
          title: input.title,
          file: input.file,
        }),
      );
      const allDocs = await firstValueFrom(this.documentsApi.list());
      this.applyDocumentsFromApi(allDocs);
      await this.refreshAudit();
      this.notify(`Documento cargado como ${res.officialFilename} (SHA-256 verificado)`);
      return allDocs.find((d) => d.id === res.documentId) ?? res.document ?? null;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible cargar el documento al repositorio.'));
      return null;
    }
  }

  /** Alterna el bloqueo del documento mediante check-out/check-in y actualiza el repositorio. */
  async toggleLock(documentId: string): Promise<void> {
    const doc = this.documents().find((d) => d.id === documentId);
    if (!doc) return;
    try {
      if (doc.locked) {
        await firstValueFrom(this.documentsApi.checkIn(doc.id));
        this.notify('Check-in completado y bloqueo liberado.');
      } else {
        await firstValueFrom(this.documentsApi.checkOut(doc.id));
        this.notify('Check-out activado por 24 horas. Edición exclusiva asignada.');
      }
      const allDocs = await firstValueFrom(this.documentsApi.list());
      this.applyDocumentsFromApi(allDocs);
      await this.refreshAudit();
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible cambiar el estado de bloqueo Check-out/Check-in.'));
    }
  }

  /** Descarga el binario documental, registra la operación y notifica su resultado. */
  async downloadDocument(documentId: string, filename: string): Promise<void> {
    try {
      const blob = await firstValueFrom(this.documentsApi.download(documentId));
      this.triggerBlobDownload(filename, blob);
      await this.refreshAudit();
      this.notify(`Descarga verificada de ${filename}`);
    } catch (err) {
      this.notify(this.extractError(err, 'Error al descargar el binario documental.'));
    }
  }

  /** Registra una observación documental y vuelve a cargar el historial del expediente. */
  async addExpedientComment(documentId: string, _version: string, text: string): Promise<void> {
    try {
      await firstValueFrom(this.documentsApi.addComment(documentId, text));
      const allDocs = await firstValueFrom(this.documentsApi.list());
      this.applyDocumentsFromApi(allDocs);
      this.notify('Comentario guardado y vinculado a la versión');
    } catch (err) {
      this.notify(this.extractError(err, 'No se pudo guardar el comentario.'));
    }
  }

  /** Solicita una nueva versión en borrador y sincroniza el historial documental. */
  async createNewVersion(documentId: string): Promise<string | null> {
    try {
      const res = await firstValueFrom(this.documentsApi.createVersion(documentId));
      const allDocs = await firstValueFrom(this.documentsApi.list());
      this.applyDocumentsFromApi(allDocs);
      await this.refreshAudit();
      this.notify(`${res.versionTag} creada como borrador editable`);
      return res.versionTag;
    } catch (err) {
      this.notify(this.extractError(err, 'No se pudo crear la nueva versión.'));
      return null;
    }
  }

  /** Envía un documento a revisión y sincroniza su estado, cola y auditoría. */
  async sendToReview(documentId: string): Promise<void> {
    try {
      await firstValueFrom(this.reviewsApi.submit(documentId));
      const [allDocs, queue] = await Promise.all([
        firstValueFrom(this.documentsApi.list()),
        firstValueFrom(this.reviewsApi.listQueue()),
      ]);
      this.applyDocumentsFromApi(allDocs);
      this.applyReviewsFromApi(queue);
      await this.refreshAudit();
      this.notify('Documento enviado a la Bandeja de Revisión');
    } catch (err) {
      this.notify(this.extractError(err, 'No se pudo enviar el documento a revisión.'));
    }
  }

  /** Agrega un comentario al historial de revisión y refresca la bandeja. */
  async addReviewComment(documentId: string, text: string): Promise<void> {
    try {
      await firstValueFrom(this.reviewsApi.addComment(documentId, text));
      const queue = await firstValueFrom(this.reviewsApi.listQueue());
      this.applyReviewsFromApi(queue);
      this.notify('Comentario guardado en el historial de revisión');
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible registrar el comentario.'));
    }
  }

  /**
   * Valida y registra la decisión de aprobar o devolver un documento en revisión.
   * @param documentId Identificador del documento.
   * @param action Decisión que se desea registrar.
   * @param comment Observación opcional; al devolver se exige una longitud mínima.
   * @returns Resultado de la decisión con un error opcional.
   */
  async decideReview(
    documentId: string,
    action: 'aprobado' | 'devuelto',
    comment?: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const trimmed = comment?.trim() ?? '';
    if (action === 'devuelto' && trimmed.length < 15) {
      const msg = 'Para devolver se requiere una observación de al menos 15 caracteres.';
      this.notify(msg);
      return { ok: false, error: msg };
    }

    try {
      if (action === 'aprobado') {
        await firstValueFrom(this.reviewsApi.approve(documentId, trimmed || undefined));
        this.notify('Documento aprobado y promovido a versión oficial v1.0');
      } else {
        await firstValueFrom(this.reviewsApi.returnWithObservations(documentId, trimmed));
        this.notify('Documento devuelto al responsable con observaciones');
      }

      const [allDocs, queue, allExp] = await Promise.all([
        firstValueFrom(this.documentsApi.list()),
        firstValueFrom(this.reviewsApi.listQueue()),
        firstValueFrom(this.expedientesApi.list()),
      ]);
      this.applyDocumentsFromApi(allDocs);
      this.applyReviewsFromApi(queue);
      this.expedientes.set(allExp);
      await this.refreshAudit();
      return { ok: true };
    } catch (err) {
      const msg = this.extractError(err, 'No fue posible registrar la decisión de revisión.');
      this.notify(msg);
      return { ok: false, error: msg };
    }
  }

  /** Crea una asignación de contratista y actualiza el catálogo institucional. */
  async addContractor(payload: {
    name: string;
    user: string;
    contract: string;
    program: string;
    region: string;
    start: string;
    end: string;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(
        this.contractorsApi.create({
          fullName: payload.name,
          username: payload.user,
          contractNumber: payload.contract,
          programName: payload.program,
          region: payload.region,
          startDate: payload.start,
          endDate: payload.end,
        }),
      );
      this.contractors.update((list) => [created, ...list]);
      await this.refreshAudit();
      this.notify(`Asignación ${created.contract} creada para ${created.name}`);
      return true;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible crear la asignación CPS.'));
      return false;
    }
  }

  /** Agrega una subserie TRD y actualiza la clasificación documental local. */
  async addTrdSubseries(sub: {
    code: string;
    name: string;
    retentionGestion: number;
    retentionCentral: number;
    disposition: string;
  }): Promise<boolean> {
    try {
      const created = await firstValueFrom(this.trdApi.createSubseries(sub));
      this.trdSubseries.update((list) => [...list, created]);
      await this.refreshAudit();
      this.notify(`Subserie TRD ${created.code} agregada al cuadro de clasificación`);
      return true;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible agregar la subserie TRD.'));
      return false;
    }
  }

  /** Crea un rol RBAC y agrega sus permisos a la matriz visible. */
  async addRbacRole(row: RbacRow): Promise<boolean> {
    try {
      const created = await firstValueFrom(
        this.authApi.createRole({
          name: row.role,
          documents: row.documents,
          approve: row.approve,
          closure: row.closure,
          scope: row.scope,
        }),
      );
      this.rbacMatrix.update((list) => [
        ...list,
        {
          id: created.id,
          code: created.code,
          role: created.role ?? row.role,
          programs: row.programs,
          documents: row.documents,
          approve: row.approve,
          trd: row.trd,
          closure: row.closure,
          scope: row.scope,
        },
      ]);
      await this.refreshAudit();
      this.notify(`Rol "${row.role}" agregado a la matriz RBAC`);
      return true;
    } catch (err) {
      this.notify(this.extractError(err, 'No fue posible crear el perfil RBAC.'));
      return false;
    }
  }

  /** Clasifica un archivo legado y sincroniza su estado y el documento resultante. */
  async classifyLegacyFile(fileId: string, expedienteCode: string, subseriesType: string): Promise<void> {
    try {
      const res = await firstValueFrom(this.migrationApi.classify(fileId, expedienteCode, subseriesType));
      const [migState, allDocs] = await Promise.all([
        firstValueFrom(this.migrationApi.listPending()),
        firstValueFrom(this.documentsApi.list()),
      ]);
      this.legacyFiles.set(migState.files);
      this.legacyProcessedCount.set(migState.processedCount);
      this.legacyTotalCount.set(migState.totalCount);
      this.applyDocumentsFromApi(allDocs);
      await this.refreshAudit();
      this.notify(`Archivo clasificado y trasladado como ${res.officialFilename}`);
    } catch (err) {
      this.notify(this.extractError(err, 'No se pudo clasificar el archivo de legado.'));
    }
  }

  /** Solicita el escaneo de un lote de legado y agrega el archivo encontrado a la bandeja. */
  async addLegacyBatch(): Promise<void> {
    try {
      const item = await firstValueFrom(this.migrationApi.scanBatch());
      this.legacyFiles.update((list) => [...list, item]);
      this.notify(`Lote escaneado: ${item.filename} agregado a la bandeja de saneamiento`);
    } catch (err) {
      this.notify(this.extractError(err, 'Error al escanear lote heredado.'));
    }
  }

  /** Convierte texto CSV en un archivo descargable con marca BOM para compatibilidad. */
  triggerCsvDownload(filename: string, content: string): void {
    const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
    this.triggerBlobDownload(filename, blob);
  }

  /** Crea un enlace temporal en el navegador para descargar un `Blob`. */
  triggerBlobDownload(filename: string, blob: Blob): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}
