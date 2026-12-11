export type PageId =
  | 'dashboard'
  | 'territorios'
  | 'programas'
  | 'expedientes'
  | 'documentos'
  | 'revision'
  | 'contratistas'
  | 'trd'
  | 'auditoria'
  | 'migracion'
  | 'guia';

export type DashboardView = 'registro' | 'acreditacion' | 'autoevaluacion';

export type RoleId =
  | 'ADMIN_DOCUMENTAL'
  | 'COORDINADOR_TERRITORIAL'
  | 'LIDER_ENTORNOS_VIRTUALES'
  | 'DOCENTE_CONTRATISTA'
  | 'ADMIN_TI';

export interface ActiveSessionUser {
  userId?: string;
  username: string;
  fullName: string;
  initials: string;
  roleId: RoleId;
  roleName: string;
  scopeDescription: string;
  territorialName: string;
  canApprove: boolean;
  canAdminTrd: boolean;
  canUpload: boolean;
}

export interface ProgramItem {
  id?: string;
  snies: string;
  name: string;
  level: string;
  mode: string;
  region: string;
  progress: number;
  status: string;
  resolution: string;
  resolutionDate: string;
  credits: number;
  duration: number;
  title: string;
  city: string;
  admission: string;
  accredited: string;
  nextEvaluation: string;
  created: string;
  area: string;
}

export interface TerritoryItem {
  id: string;
  code: string;
  manualDependency: string;
  name: string;
  area: string;
  color: string;
  coords: [number, number];
  progress: number;
  cases: number;
  alerts: number;
  processes: string[];
  activeExpedientesCount?: number;
  programsCount?: number;
}

export interface DocumentVersionItem {
  id?: string;
  version: string;
  date: string;
  author: string;
  status: 'Borrador' | 'En revisión' | 'Aprobado' | 'Devuelto' | 'Archivado';
  changes: string;
  pages?: number;
  sha256: string;
  sizeLabel: string;
}

export interface ExpedientComment {
  id?: string;
  documentId: string;
  version: string;
  author: string;
  role: string;
  time: string;
  text: string;
}

export interface DocumentItem {
  id: string;
  expedienteId?: string;
  expedienteCode: string;
  folioNumber: number;
  name: string;
  officialFilename: string;
  condition: string;
  subseriesCode: string;
  docTypeCode: string;
  version: string;
  owner: string;
  date: string;
  status: 'Borrador' | 'En revisión' | 'Aprobado' | 'Devuelto' | 'Archivado';
  locked: boolean;
  lockedBy?: string;
  sha256: string;
  sizeLabel: string;
  versions?: DocumentVersionItem[];
  comments?: ExpedientComment[];
}

export interface ExpedienteItem {
  id: string;
  code: string;
  snies: string;
  programName: string;
  region: string;
  mode: string;
  processType: 'RENOVACIÓN' | 'NUEVO' | 'MODIFICACIÓN';
  status: 'En elaboración' | 'En revisión' | 'Por radicar' | 'Cerrado FUID';
  stage: number;
  progress: number;
  approvedCount: number;
  pendingCount: number;
  updatedLabel: string;
  sacesRadicado?: string;
}

export interface ReviewComment {
  text: string;
  time: string;
  author: string;
  role: string;
}

export interface ReviewItem {
  id: string;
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
  comments?: ReviewComment[];
}

export interface ContractorItem {
  id?: string;
  name: string;
  user: string;
  contract: string;
  program: string;
  region: string;
  start: string;
  end: string;
  active: boolean;
}

export interface TrdDocumentTypeItem {
  id: number;
  subseriesId: number;
  codeAcronym: string;
  name: string;
  sacesProcedure?: string | null;
  isMandatory: boolean;
}

export interface TrdSubseriesItem {
  id?: number;
  code: string;
  name: string;
  retentionGestion: number;
  retentionCentral: number;
  disposition: string;
  extensions: string;
  types: string[];
  example: string;
  documentTypes?: TrdDocumentTypeItem[];
}

export interface RbacRow {
  id?: number;
  code?: string;
  role: string;
  programs: string;
  documents: string;
  approve: string;
  trd: string;
  closure: string;
  scope: string;
}

export interface AuditItem {
  sequenceId: number;
  eventId: string;
  timestampIso: string;
  action: string;
  user: string;
  role: string;
  item: string;
  time: string;
  ip: string;
  tone: 'green' | 'blue' | 'orange' | 'gray';
  fileSha256?: string;
  previousEntryHash: string;
  entryHash: string;
}

export interface LegacyFileItem {
  id: string;
  filename: string;
  sourcePath: string;
  sizeLabel: string;
  selectedExpediente: string;
  selectedSubseriesType: string;
}

export interface CalendarEvent {
  month: string;
  day: string;
  title: string;
  detail: string;
  category: string;
  tone: 'blue' | 'green' | 'orange' | 'red';
}

export interface CalendarData {
  title: string;
  subtitle: string;
  events: CalendarEvent[];
}

export interface ApiHealthInfo {
  status: string;
  provider: string;
  database: string;
  service: string;
}

export interface ApiDashboardMetrics {
  region: string;
  activeExpedientesCount: number;
  totalProgramsCount: number;
  docsInReviewCount: number;
  averageProgressPct: number;
}
