import {
  ActiveSessionUser,
  CalendarData,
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

export const NAV_ITEMS: { id: PageId; label: string; icon: string; group?: string; dividerAfter?: boolean }[] = [
  { id: 'dashboard', label: 'Tablero ejecutivo', icon: 'dashboard', group: 'Gestión' },
  { id: 'territorios', label: 'Mapa territorial', icon: 'map' },
  { id: 'programas', label: 'Programas académicos', icon: 'school' },
  { id: 'expedientes', label: 'Expedientes', icon: 'folder_open', dividerAfter: true },
  { id: 'documentos', label: 'Documentos', icon: 'description' },
  { id: 'revision', label: 'Bandeja de revisión', icon: 'fact_check', group: 'Flujos' },
  { id: 'contratistas', label: 'Contratistas', icon: 'badge' },
  { id: 'trd', label: 'TRD y permisos', icon: 'account_tree', group: 'Administración' },
  { id: 'auditoria', label: 'Auditoría y cierre', icon: 'verified_user' },
  { id: 'migracion', label: 'Migración', icon: 'swap_horiz' },
  { id: 'guia', label: 'Guía de uso y SQL/.NET', icon: 'menu_book', group: 'Ayuda y Documentación' },
];

export const ROLE_PRESETS: Record<RoleId, ActiveSessionUser> = {
  ADMIN_DOCUMENTAL: {
    username: 'ricardo.grzon',
    fullName: 'Ricardo Grzon Bello',
    initials: 'RG',
    roleId: 'ADMIN_DOCUMENTAL',
    roleName: 'Administrador Documental',
    scopeDescription: 'Alcance nacional · Puede consultar, comentar, devolver, aprobar y cerrar FUID.',
    territorialName: 'Sede Central',
    canApprove: true,
    canAdminTrd: true,
    canUpload: true,
  },
  COORDINADOR_TERRITORIAL: {
    username: 'ana.martinez',
    fullName: 'Ana Martínez López',
    initials: 'AM',
    roleId: 'COORDINADOR_TERRITORIAL',
    roleName: 'Coordinador Territorial',
    scopeDescription: 'Alcance territorial (Antioquia) · Revisa y emite aval territorial.',
    territorialName: 'Antioquia',
    canApprove: true,
    canAdminTrd: false,
    canUpload: true,
  },
  LIDER_ENTORNOS_VIRTUALES: {
    username: 'julian.mendez',
    fullName: 'Julián Méndez Rincón',
    initials: 'JM',
    roleId: 'LIDER_ENTORNOS_VIRTUALES',
    roleName: 'Líder Entornos Virtuales',
    scopeDescription: 'Alcance nacional · Aval técnico de programas virtuales y medios LMS.',
    territorialName: 'Sede Central',
    canApprove: true,
    canAdminTrd: false,
    canUpload: true,
  },
  DOCENTE_CONTRATISTA: {
    username: 'laura.gomez',
    fullName: 'Laura Gómez Rodríguez',
    initials: 'LG',
    roleId: 'DOCENTE_CONTRATISTA',
    roleName: 'Docente / Contratista',
    scopeDescription: 'Alcance asignado · Carga borradores v0.x y responde observaciones (sujeto a CPS vigente).',
    territorialName: 'Sede Central',
    canApprove: false,
    canAdminTrd: false,
    canUpload: true,
  },
  ADMIN_TI: {
    username: 'admin.ti',
    fullName: 'Soporte Plataforma TI',
    initials: 'TI',
    roleId: 'ADMIN_TI',
    roleName: 'Administrador TI',
    scopeDescription: 'Alcance técnico · Monitoreo de integridad SHA-256, auditoría y metadatos.',
    territorialName: 'Sede Central',
    canApprove: false,
    canAdminTrd: true,
    canUpload: false,
  },
};

export const PROGRAM_REGION_COLORS: Record<string, string> = {
  'Sede Central': '#146499',
  'Antioquia': '#40A2D9',
  'Tolima': '#C4B49A',
  'Santander': '#EB8B09',
  'Valle del Cauca': '#235780',
};

export const INITIAL_PROGRAMS: ProgramItem[] = [
  { snies: '51868', name: 'Administración Pública', level: 'Pregrado', mode: 'Presencial', region: 'Sede Central', progress: 96, status: 'Vigente', resolution: '4549', resolutionDate: '11 mar 2025', credits: 180, duration: 10, title: 'Administrador Público', city: 'Bogotá', admission: 'Semestral', accredited: 'Sí · Vigente', nextEvaluation: '2028-1', created: '1965', area: 'Economía, administración, contaduría y afines' },
  { snies: '1697', name: 'Administración Pública Territorial', level: 'Pregrado', mode: 'A distancia', region: 'Sede Central', progress: 82, status: 'Vigente', resolution: '8902', resolutionDate: '29 may 2023', credits: 156, duration: 10, title: 'Administrador Público', city: 'Bogotá', admission: 'Semestral', accredited: 'Sí · Desarrollar informe', nextEvaluation: '2026-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '116204', name: 'Economía Pública', level: 'Pregrado', mode: 'Presencial', region: 'Sede Central', progress: 91, status: 'Vigente', resolution: '17745', resolutionDate: '18 sep 2023', credits: 150, duration: 9, title: 'Economista Público', city: 'Bogotá', admission: 'Semestral', accredited: 'Aún no acreditable', nextEvaluation: '2027-1', created: '2023', area: 'Economía, administración, contaduría y afines' },
  { snies: '104436', name: 'Maestría en Administración Pública', level: 'Maestría', mode: 'A distancia', region: 'Sede Central', progress: 94, status: 'Vigente', resolution: '11015', resolutionDate: '29 may 2025', credits: 52, duration: 4, title: 'Magíster en Administración Pública', city: 'Bogotá', admission: 'Anual', accredited: 'No acreditado', nextEvaluation: '2028-1', created: '2013', area: 'Economía, administración, contaduría y afines' },
  { snies: '19790', name: 'Maestría en Administración Pública', level: 'Maestría', mode: 'Presencial', region: 'Sede Central', progress: 90, status: 'Vigente', resolution: '23123', resolutionDate: '29 may 2023', credits: 57, duration: 4, title: 'Magíster en Administración Pública', city: 'Bogotá', admission: 'Anual', accredited: 'No acreditado', nextEvaluation: '2026-1', created: '2002', area: 'Economía, administración, contaduría y afines' },
  { snies: '105630', name: 'Maestría en Derechos Humanos, Gestión de la Transición y Posconflicto', level: 'Maestría', mode: 'A distancia', region: 'Sede Central', progress: 88, status: 'Vigente', resolution: '02055', resolutionDate: '3 ago 2026', credits: 52, duration: 4, title: 'Magíster en Derechos Humanos, Gestión de la Transición y Posconflicto', city: 'Bogotá', admission: 'Semestral', accredited: 'No acreditado', nextEvaluation: '2029-1', created: '2014', area: 'Ciencias Sociales y Humanas' },
  { snies: '5144', name: 'Especialización en Alta Dirección del Estado', level: 'Especialización', mode: 'Presencial', region: 'Sede Central', progress: 86, status: 'En proceso MEN', resolution: '9971', resolutionDate: '17 jun 2020', credits: 24, duration: 2, title: 'Especialista en Alta Dirección del Estado', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2028-1', created: '1997', area: 'Economía, administración, contaduría y afines' },
  { snies: '17598', name: 'Especialización en Finanzas Públicas', level: 'Especialización', mode: 'A distancia', region: 'Sede Central', progress: 84, status: 'En proceso MEN', resolution: '10385', resolutionDate: '24 jun 2020', credits: 24, duration: 2, title: 'Especialista en Finanzas Públicas', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2028-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '102617', name: 'Especialización en Finanzas Públicas', level: 'Especialización', mode: 'Virtual', region: 'Sede Central', progress: 84, status: 'En proceso MEN', resolution: '10386', resolutionDate: '24 jun 2020', credits: 24, duration: 2, title: 'Especialista en Finanzas Públicas', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2028-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '1703', name: 'Especialización en Gerencia Social', level: 'Especialización', mode: 'A distancia', region: 'Sede Central', progress: 80, status: 'En proceso MEN', resolution: '7066', resolutionDate: '11 may 2020', credits: 24, duration: 2, title: 'Especialista en Gerencia Social', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2028-1', created: '1993', area: 'Economía, administración, contaduría y afines' },
  { snies: '102620', name: 'Especialización en Gerencia Social', level: 'Especialización', mode: 'Virtual', region: 'Sede Central', progress: 82, status: 'En proceso MEN', resolution: '21981', resolutionDate: '24 nov 2020', credits: 24, duration: 2, title: 'Especialista en Gerencia Social', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2028-1', created: '1993', area: 'Economía, administración, contaduría y afines' },
  { snies: '19771', name: 'Especialización en Gestión Pública', level: 'Especialización', mode: 'A distancia', region: 'Sede Central', progress: 79, status: 'En proceso MEN', resolution: '11425', resolutionDate: '2 jul 2020', credits: 24, duration: 2, title: 'Especialista en Gestión Pública', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2029-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '102619', name: 'Especialización en Gestión Pública', level: 'Especialización', mode: 'Virtual', region: 'Sede Central', progress: 78, status: 'En proceso MEN', resolution: '7067', resolutionDate: '11 may 2020', credits: 24, duration: 2, title: 'Especialista en Gestión Pública', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2029-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '10406', name: 'Especialización en Gestión y Planificación del Desarrollo Urbano y Regional', level: 'Especialización', mode: 'A distancia', region: 'Sede Central', progress: 77, status: 'En proceso MEN', resolution: '9891', resolutionDate: '17 jun 2020', credits: 24, duration: 2, title: 'Especialista en Gestión y Planificación del Desarrollo Urbano y Regional', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2029-1', created: '1993', area: 'Economía, administración, contaduría y afines' },
  { snies: '15794', name: 'Especialización en Proyectos de Desarrollo', level: 'Especialización', mode: 'A distancia', region: 'Sede Central', progress: 64, status: 'Desarrollando documento', resolution: '17588', resolutionDate: '16 sep 2021', credits: 24, duration: 2, title: 'Especialista en Proyectos de Desarrollo', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2029-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
  { snies: '102618', name: 'Especialización en Proyectos de Desarrollo', level: 'Especialización', mode: 'Virtual', region: 'Sede Central', progress: 76, status: 'En proceso MEN', resolution: '7204', resolutionDate: '12 may 2020', credits: 24, duration: 2, title: 'Especialista en Proyectos de Desarrollo', city: 'Bogotá', admission: 'Semestral', accredited: 'No aplica', nextEvaluation: '2029-1', created: '1998', area: 'Economía, administración, contaduría y afines' },
];

export const TERRITORIES: TerritoryItem[] = [
  { id: 'central', code: '01', manualDependency: '12_100', name: 'Sede Principal', area: 'Bogotá D.C.', color: '#146499', coords: [4.711, -74.072], progress: 91, cases: 8, alerts: 1, processes: ['Renovación Maestría en Administración Pública', 'Modificación Especialización en Gestión Pública'] },
  { id: 'antioquia', code: '02', manualDependency: '12_100_1', name: 'Antioquia', area: 'Antioquia · Medellín', color: '#40A2D9', coords: [6.245, -75.574], progress: 78, cases: 4, alerts: 1, processes: ['Registro nuevo APT Medellín', 'Renovación Especialización en Finanzas Públicas'] },
  { id: 'choco', code: '08', manualDependency: '12_100_7', name: 'Chocó', area: 'Chocó · Quibdó', color: '#DD5050', coords: [5.695, -76.658], progress: 58, cases: 2, alerts: 2, processes: ['Registro nuevo APT Quibdó', 'Saneamiento documental 2025'] },
  { id: 'atlantico', code: '03', manualDependency: '12_100_2', name: 'Atlántico, Cesar, Magdalena y La Guajira', area: 'Caribe norte · Barranquilla', color: '#2373B1', coords: [10.968, -74.781], progress: 72, cases: 5, alerts: 1, processes: ['Renovación APT Barranquilla', 'Modificación de cobertura territorial'] },
  { id: 'bolivar', code: '04', manualDependency: '12_100_3', name: 'Bolívar, Córdoba, Sucre y San Andrés', area: 'Caribe occidental · Cartagena', color: '#34A66A', coords: [9.304, -75.397], progress: 69, cases: 3, alerts: 1, processes: ['Registro nuevo APT Cartagena', 'Consolidación de condiciones institucionales'] },
  { id: 'boyaca', code: '05', manualDependency: '12_100_4', name: 'Boyacá y Casanare', area: 'Boyacá · Tunja', color: '#5CA7C5', coords: [5.535, -73.367], progress: 81, cases: 3, alerts: 0, processes: ['Renovación APT Tunja', 'Aval de medios educativos'] },
  { id: 'caldas', code: '06', manualDependency: '12_100_5', name: 'Caldas', area: 'Caldas · Manizales', color: '#9D1C5E', coords: [5.07, -75.513], progress: 74, cases: 2, alerts: 0, processes: ['Renovación Especialización en Proyectos', 'Cierre FUID 2025'] },
  { id: 'cauca', code: '07', manualDependency: '12_100_6', name: 'Cauca', area: 'Cauca · Popayán', color: '#672880', coords: [2.444, -76.614], progress: 64, cases: 3, alerts: 1, processes: ['Renovación APT Popayán', 'Revisión de aspectos curriculares'] },
  { id: 'cundinamarca', code: '09', manualDependency: '12_100_8', name: 'Cundinamarca', area: 'Cundinamarca · Fusagasugá', color: '#95A6C4', coords: [4.82, -74.1], progress: 86, cases: 4, alerts: 0, processes: ['Registro nuevo Especialización Territorial', 'Radicación SACES en preparación'] },
  { id: 'meta', code: '11', manualDependency: '12_100_10', name: 'Meta, Guainía, Vaupés, Vichada y Amazonas', area: 'Orinoquía · Villavicencio', color: '#8DBA24', coords: [4.142, -73.626], progress: 56, cases: 4, alerts: 2, processes: ['Renovación APT Villavicencio', 'Migración de archivo histórico'] },
  { id: 'narino', code: '12', manualDependency: '12_100_11', name: 'Nariño y Alto Putumayo', area: 'Nariño · Pasto', color: '#058D9E', coords: [1.214, -77.278], progress: 77, cases: 2, alerts: 0, processes: ['Renovación APT Pasto', 'Validación de infraestructura regional'] },
  { id: 'norte', code: '13', manualDependency: '12_100_12', name: 'Norte de Santander y Arauca', area: 'Nororiente · Cúcuta', color: '#E9B40F', coords: [7.893, -72.508], progress: 61, cases: 3, alerts: 2, processes: ['Renovación APT Cúcuta', 'Subsanación de condición 08'] },
  { id: 'eje', code: '14', manualDependency: '12_100_13', name: 'Quindío y Risaralda', area: 'Eje Cafetero · Pereira', color: '#41A439', coords: [4.814, -75.694], progress: 83, cases: 2, alerts: 0, processes: ['Modificación APT Pereira', 'Cierre electrónico de expediente'] },
  { id: 'santander', code: '15', manualDependency: '12_100_14', name: 'Santander', area: 'Santander · Bucaramanga', color: '#EB8B09', coords: [7.119, -73.123], progress: 69, cases: 3, alerts: 1, processes: ['Renovación Especialización en Gestión Pública', 'Aval técnico Entornos Virtuales'] },
  { id: 'tolima', code: '16', manualDependency: '12_100_15', name: 'Tolima', area: 'Tolima · Ibagué', color: '#C4B49A', coords: [4.438, -75.232], progress: 84, cases: 4, alerts: 1, processes: ['Radicación Especialización en Gestión Pública', 'Revisión final Archivo Central'] },
  { id: 'valle', code: '17', manualDependency: '12_100_16', name: 'Valle del Cauca', area: 'Valle del Cauca · Cali', color: '#235780', coords: [3.452, -76.532], progress: 62, cases: 3, alerts: 1, processes: ['Renovación Administración Pública', 'Consolidación de evidencias docentes'] },
  { id: 'huila', code: '10', manualDependency: '12_100_9', name: 'Huila, Caquetá y Putumayo', area: 'Centro sur · Neiva', color: '#6C8E2E', coords: [2.938, -75.281], progress: 71, cases: 3, alerts: 1, processes: ['Registro nuevo APT Neiva', 'Migración documental Caquetá'] },
];

export const DEPARTMENT_TO_TERRITORY: Record<string, string> = {
  'AMAZONAS': 'meta',
  'ANTIOQUIA': 'antioquia',
  'ARAUCA': 'norte',
  'ATLÁNTICO': 'atlantico',
  'BOGOTÁ, D.C.': 'central',
  'BOLÍVAR': 'bolivar',
  'BOYACÁ': 'boyaca',
  'CALDAS': 'caldas',
  'CAQUETÁ': 'huila',
  'CASANARE': 'boyaca',
  'CAUCA': 'cauca',
  'CESAR': 'atlantico',
  'CHOCÓ': 'choco',
  'CÓRDOBA': 'bolivar',
  'CUNDINAMARCA': 'cundinamarca',
  'GUAINÍA': 'meta',
  'GUAVIARE': 'meta',
  'HUILA': 'huila',
  'LA GUAJIRA': 'atlantico',
  'MAGDALENA': 'atlantico',
  'META': 'meta',
  'NARIÑO': 'narino',
  'NORTE DE SANTANDER': 'norte',
  'PUTUMAYO': 'huila',
  'QUINDIO': 'eje',
  'RISARALDA': 'eje',
  'ARCHIPIÉLAGO DE SAN ANDRÉS, PROVIDENCIA Y SANTA CATALINA': 'bolivar',
  'SANTANDER': 'santander',
  'SUCRE': 'bolivar',
  'TOLIMA': 'tolima',
  'VALLE DEL CAUCA': 'valle',
  'VAUPÉS': 'meta',
  'VICHADA': 'meta',
};

export const RESPONSIBLE_TEAM_SETS = [
  [
    { name: 'Laura Gómez Rodríguez', role: 'Docente', initials: 'LG', relation: 'Docente de planta', email: 'laura.gomez@esap.edu.co' },
    { name: 'Mario Rodríguez Peña', role: 'Contratista', initials: 'MR', relation: 'Contrato CPS-2026-0712', email: 'mario.rodriguez@esap.edu.co' },
    { name: 'Ana Martínez López', role: 'Coordinadora', initials: 'AM', relation: 'Coordinación Territorial', email: 'ana.martinez@esap.edu.co' },
    { name: 'Felipe Torres Vargas', role: 'Director', initials: 'FT', relation: 'Dirección Académica', email: 'felipe.torres@esap.edu.co' },
  ],
  [
    { name: 'Diana Rojas Castillo', role: 'Docente', initials: 'DR', relation: 'Docente ocasional', email: 'diana.rojas@esap.edu.co' },
    { name: 'Andrés Pérez Silva', role: 'Contratista', initials: 'AP', relation: 'Contrato CPS-2026-0841', email: 'andres.perez@esap.edu.co' },
    { name: 'Carolina Vega Ruiz', role: 'Coordinadora', initials: 'CV', relation: 'Coordinación Territorial', email: 'carolina.vega@esap.edu.co' },
    { name: 'Julián Méndez Rincón', role: 'Director', initials: 'JM', relation: 'Entornos Virtuales', email: 'julian.mendez@esap.edu.co' },
  ],
];

export const QUALITY_FACTORS = [
  { code: 'F1', name: 'Denominación', weight: 8 },
  { code: 'F2', name: 'Justificación', weight: 10 },
  { code: 'F3', name: 'Aspectos curriculares', weight: 15 },
  { code: 'F4', name: 'Organización académica', weight: 10 },
  { code: 'F5', name: 'Investigación e innovación', weight: 12 },
  { code: 'F6', name: 'Relación con el sector externo', weight: 8 },
  { code: 'F7', name: 'Profesores', weight: 15 },
  { code: 'F8', name: 'Medios educativos', weight: 12 },
  { code: 'F9', name: 'Infraestructura', weight: 10 },
];

export const REGISTRATION_RECORDS = [
  { id: '110542', name: 'Maestría en Administración Pública', type: 'Renovación', region: 'Sede Principal', stage: 3, progress: [100, 100, 92, 88, 76, 83, 79, 68, 72] },
  { id: '102833', name: 'Administración Pública Territorial', type: 'Registro nuevo', region: 'Antioquia', stage: 2, progress: [100, 86, 72, 61, 48, 64, 69, 55, 58] },
  { id: '106218', name: 'Especialización en Gestión Pública', type: 'Renovación', region: 'Tolima', stage: 4, progress: [100, 100, 100, 94, 88, 96, 91, 86, 90] },
  { id: '107415', name: 'Especialización en Proyectos de Desarrollo', type: 'Modificación', region: 'Santander', stage: 1, progress: [92, 70, 54, 43, 32, 46, 51, 38, 44] },
];

export const ACCREDITATION_PROGRAMS = [
  { snies: '51868', name: 'Administración Pública', mode: 'Presencial', level: 'Pregrado', status: 'Vigente', accredited: true, resolution: '4549', lastResolution: '11 mar 2025', term: '6 años', expires: '11 mar 2031', saces: 'Radicado', improvement: 'Plan 6 meses entregado', progress: 86 },
  { snies: '1697', name: 'Administración Pública Territorial', mode: 'A distancia', level: 'Pregrado', status: 'Desarrollar informe', accredited: true, resolution: '8902', lastResolution: '29 may 2023', term: '6 años', expires: '29 may 2029', saces: 'SACES-CNA activo', improvement: 'Seguimiento de mitad de vigencia', progress: 61 },
  { snies: '116204', name: 'Economía Pública', mode: 'Presencial', level: 'Pregrado', status: 'Aún no acreditable', accredited: false, resolution: 'No aplica', lastResolution: 'No aplica', term: 'No aplica', expires: 'No aplica', saces: 'No iniciado', improvement: 'No aplica', progress: 24 },
  { snies: '19790', name: 'Maestría en Administración Pública', mode: 'Presencial', level: 'Maestría', status: 'Condiciones iniciales', accredited: false, resolution: 'En preparación', lastResolution: 'No aplica', term: 'No aplica', expires: 'No aplica', saces: 'Pendiente', improvement: 'No aplica', progress: 42 },
];

export const SELF_EVALUATION_PROGRAMS = [
  { snies: '51868', name: 'Administración Pública', process: 'Autorregulación · Autoevaluación', next: '2028-1', stages: ['2028-1', '2028-1', '2029-1', '2029-1'], last: 'No se ha realizado', current: 0 },
  { snies: '1697', name: 'Administración Pública Territorial', process: 'Autoevaluación', next: '2026-1', stages: ['2026-1', '2026-1', '2027-1', '2027-1'], last: '2025', current: 2 },
  { snies: '116204', name: 'Economía Pública', process: 'Autorregulación · Autoevaluación', next: '2027-1', stages: ['2027-1', '2027-1', '2028-1', '2028-1'], last: 'No se ha realizado', current: 1 },
  { snies: '104436', name: 'Maestría en Administración Pública · Distancia', process: 'Autoevaluación', next: '2028-1', stages: ['2028-1', '2028-1', '2029-1', '2029-1'], last: 'No se ha realizado', current: 0 },
  { snies: '19790', name: 'Maestría en Administración Pública · Presencial', process: 'Autoevaluación', next: '2026-1', stages: ['2026-1', '2026-1', '2026-2', '2026-2'], last: 'No se ha realizado', current: 3 },
];

export const CALENDAR_MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

export const DASHBOARD_CALENDARS: Record<DashboardView, CalendarData> = {
  registro: {
    title: 'Calendario de Registro Calificado',
    subtitle: 'Entregas del documento maestro, revisión, cargue y seguimiento ante el MEN.',
    events: [
      { month: 'ENE', day: '26', title: 'Inicio de monitoreo documental', detail: 'Programas con renovación activa · Monitoreo 1', category: 'Documento maestro', tone: 'blue' },
      { month: 'FEB', day: '27', title: 'Primera entrega completa', detail: 'Entrega de versión consolidada por las decanaturas', category: 'Entrega', tone: 'green' },
      { month: 'MAR', day: '16', title: 'Primera revisión GGPA', detail: 'Validación técnica y devolución de observaciones', category: 'Revisión', tone: 'orange' },
      { month: 'JUN', day: '30', title: 'Cierre de cargue en SACES', detail: 'Validación de anexos y cierre del expediente digital', category: 'SACES', tone: 'red' },
      { month: 'SEP', day: '18', title: 'Seguimiento de proceso MEN', detail: 'Control de requerimientos y subsanaciones', category: 'MEN', tone: 'blue' },
      { month: 'NOV', day: '27', title: 'Cierre anual de expedientes', detail: 'Balance de radicaciones y actualización de vigencias', category: 'Cierre', tone: 'green' },
    ],
  },
  acreditacion: {
    title: 'Calendario de Acreditación',
    subtitle: 'Agenda CNA, informes de autoevaluación y planes de mejoramiento.',
    events: [
      { month: 'FEB', day: '20', title: 'Comité de acreditación APT', detail: 'Aprobación del cronograma y responsables del informe', category: 'Comité', tone: 'blue' },
      { month: 'ABR', day: '15', title: 'Entrega de informe de autoevaluación', detail: 'Administración Pública Territorial · Corte de evidencias', category: 'Informe CNA', tone: 'orange' },
      { month: 'JUN', day: '30', title: 'Radicación SACES-CNA', detail: 'Cargue del informe y anexos institucionales', category: 'Radicación', tone: 'red' },
      { month: 'AGO', day: '14', title: 'Preparación de evaluación externa', detail: 'Agenda de pares y verificación documental', category: 'Pares', tone: 'blue' },
      { month: 'OCT', day: '16', title: 'Seguimiento al plan de mejoramiento', detail: 'Control de acciones e indicadores a mitad de vigencia', category: 'Mejoramiento', tone: 'green' },
      { month: 'DIC', day: '04', title: 'Balance anual de acreditación', detail: 'Consolidación de resultados y alertas de vigencia', category: 'Cierre', tone: 'green' },
    ],
  },
  autoevaluacion: {
    title: 'Calendario de Autoevaluación y Autorregulación',
    subtitle: 'Periodos de las cuatro etapas del ciclo institucional de mejoramiento.',
    events: [
      { month: 'FEB', day: '09', title: 'Etapa 1 · Alistamiento', detail: 'Conformación de equipos y definición de fuentes', category: 'Etapa 1', tone: 'blue' },
      { month: 'MAR', day: '30', title: 'Etapa 2 · Autoevaluación', detail: 'Inicio de recolección, análisis y valoración', category: 'Etapa 2', tone: 'orange' },
      { month: 'JUN', day: '19', title: 'Corte de evidencias 2026-1', detail: 'Validación de instrumentos y participación', category: 'Evidencias', tone: 'red' },
      { month: 'AGO', day: '10', title: 'Etapa 3 · Autorregulación', detail: 'Formulación y priorización del plan de mejoramiento', category: 'Etapa 3', tone: 'blue' },
      { month: 'OCT', day: '23', title: 'Seguimiento de acciones', detail: 'Control de metas, responsables y soportes', category: 'Seguimiento', tone: 'green' },
      { month: 'NOV', day: '30', title: 'Etapa 4 · Cierre del ciclo', detail: 'Evaluación de resultados y programación del nuevo periodo', category: 'Etapa 4', tone: 'green' },
    ],
  },
};

export const REGISTRATION_HISTORY = [
  { territory: 'central', snies: '110542', program: 'Maestría en Administración Pública', resolution: 'Resolución MEN 018222', obtained: '12 oct 2021', expires: '12 oct 2028', renewal: '12 oct 2027', days: 328, cycle: 'Renovación' },
  { territory: 'central', snies: '106104', program: 'Especialización en Gestión Pública', resolution: 'Resolución MEN 009841', obtained: '24 jun 2022', expires: '24 jun 2029', renewal: '24 jun 2028', days: 584, cycle: 'Vigente' },
  { territory: 'antioquia', snies: '102833', program: 'Administración Pública Territorial', resolution: 'Resolución MEN 014562', obtained: '30 may 2021', expires: '30 may 2028', renewal: '30 may 2027', days: 193, cycle: 'Renovación' },
  { territory: 'tolima', snies: '106218', program: 'Especialización en Gestión Pública', resolution: 'Resolución MEN 021304', obtained: '18 dic 2021', expires: '18 dic 2028', renewal: '18 dic 2027', days: 395, cycle: 'Renovación' },
  { territory: 'santander', snies: '107415', program: 'Especialización en Proyectos de Desarrollo', resolution: 'Resolución MEN 006742', obtained: '10 abr 2023', expires: '10 abr 2030', renewal: '10 abr 2029', days: 874, cycle: 'Vigente' },
  { territory: 'valle', snies: '101996', program: 'Administración Pública', resolution: 'Resolución MEN 003168', obtained: '15 mar 2021', expires: '15 mar 2028', renewal: '15 mar 2027', days: 117, cycle: 'Renovación prioritaria' },
  { territory: 'norte', snies: '104782', program: 'Administración Pública Territorial', resolution: 'Resolución MEN 011906', obtained: '08 ago 2022', expires: '08 ago 2029', renewal: '08 ago 2028', days: 629, cycle: 'Vigente' },
  { territory: 'meta', snies: '109336', program: 'Especialización en Finanzas Públicas', resolution: 'Resolución MEN 017541', obtained: '02 sep 2021', expires: '02 sep 2028', renewal: '02 sep 2027', days: 288, cycle: 'Renovación' },
];

export const EXPIRATION_ALERTS = [
  {
    tone: 'red' as const,
    status: 'Crítico',
    count: 7,
    description: 'Vencimiento menor a 180 días',
    programs: [
      { name: 'Administración Pública', territory: 'Valle del Cauca', date: '15 mar 2028', days: 117 },
      { name: 'Especialización en Finanzas Públicas', territory: 'Caldas', date: '09 feb 2028', days: 82 },
      { name: 'Administración Pública Territorial', territory: 'Chocó', date: '13 abr 2028', days: 146 },
    ],
  },
  {
    tone: 'yellow' as const,
    status: 'Preventivo',
    count: 11,
    description: 'Vencimiento entre 181 y 365 días',
    programs: [
      { name: 'Maestría en Administración Pública', territory: 'Sede Principal', date: '12 oct 2028', days: 328 },
      { name: 'Especialización en Finanzas Públicas', territory: 'Meta', date: '02 sep 2028', days: 288 },
      { name: 'Administración Pública Territorial', territory: 'Antioquia', date: '30 may 2028', days: 193 },
    ],
  },
  {
    tone: 'green' as const,
    status: 'En tiempo',
    count: 24,
    description: 'Vigencia superior a 365 días',
    programs: [
      { name: 'Especialización en Gestión Pública', territory: 'Sede Principal', date: '24 jun 2029', days: 584 },
      { name: 'Administración Pública Territorial', territory: 'Norte de Santander y Arauca', date: '08 ago 2029', days: 629 },
      { name: 'Especialización en Proyectos de Desarrollo', territory: 'Santander', date: '10 abr 2030', days: 874 },
    ],
  },
];

export const INITIAL_EXPEDIENTES: ExpedienteItem[] = [
  { id: 'cccc0001-0000-4000-8000-000000000001', code: 'EXP-19790-2026', snies: '19790', programName: 'Maestría en Administración Pública', region: 'Sede Central', mode: 'Presencial', processType: 'RENOVACIÓN', status: 'En revisión', stage: 3, progress: 90, approvedCount: 6, pendingCount: 3, updatedLabel: 'Hoy' },
  { id: 'cccc0002-0000-4000-8000-000000000002', code: 'EXP-1697-2026', snies: '1697', programName: 'Administración Pública Territorial', region: 'Sede Central', mode: 'A distancia', processType: 'RENOVACIÓN', status: 'En elaboración', stage: 2, progress: 82, approvedCount: 7, pendingCount: 2, updatedLabel: 'Hace 1 día' },
  { id: 'cccc0003-0000-4000-8000-000000000003', code: 'EXP-116204-2026', snies: '116204', programName: 'Economía Pública', region: 'Sede Central', mode: 'Presencial', processType: 'NUEVO', status: 'Por radicar', stage: 4, progress: 91, approvedCount: 8, pendingCount: 1, updatedLabel: 'Hace 2 días' },
  { id: 'cccc0004-0000-4000-8000-000000000004', code: 'EXP-104436-2026', snies: '104436', programName: 'Maestría en Administración Pública (Distancia)', region: 'Sede Central', mode: 'A distancia', processType: 'MODIFICACIÓN', status: 'En elaboración', stage: 2, progress: 74, approvedCount: 5, pendingCount: 4, updatedLabel: 'Hace 3 días' },
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  { id: 'dddd0001-0000-4000-8000-000000000001', expedienteId: 'cccc0001-0000-4000-8000-000000000001', expedienteCode: 'EXP-19790-2026', folioNumber: 1, name: 'Documento maestro del programa', officialFilename: '01_19790_10_1001_01_2026_v0.4.pdf', condition: '01. Denominación', subseriesCode: '10.01', docTypeCode: '01', version: 'v0.4', owner: 'Laura Gómez', date: '18 nov 2026', status: 'Borrador', locked: false, sha256: '4b2f8c9a12d4e890ab45c7d10e9a23f458c091ab3d4f6e20a18c349b11772f01', sizeLabel: '4,2 MB' },
  { id: 'dddd0002-0000-4000-8000-000000000002', expedienteId: 'cccc0001-0000-4000-8000-000000000001', expedienteCode: 'EXP-19790-2026', folioNumber: 2, name: 'Justificación del programa', officialFilename: '01_19790_10_1001_02_2026_v1.0.pdf', condition: '02. Justificación', subseriesCode: '10.01', docTypeCode: '02', version: 'v1.0', owner: 'Carlos Méndez', date: '17 nov 2026', status: 'Aprobado', locked: false, sha256: '9f8e1a24b7c0d3912854fa670bc9e214d81234a09f7e1c2b3a4d5e6f708192a3', sizeLabel: '2,8 MB' },
  { id: 'dddd0003-0000-4000-8000-000000000003', expedienteId: 'cccc0001-0000-4000-8000-000000000001', expedienteCode: 'EXP-19790-2026', folioNumber: 3, name: 'Contenidos curriculares y resultados de aprendizaje', officialFilename: '01_19790_10_1001_03_2026_v0.7.pdf', condition: '03. Aspectos curriculares', subseriesCode: '10.01', docTypeCode: '03', version: 'v0.7', owner: 'Diana Rojas', date: '16 nov 2026', status: 'En revisión', locked: false, sha256: '71c3a50e98b2d4f10c92837465ab1029384756fedcba0192837465abcdef1234', sizeLabel: '6,5 MB' },
  { id: 'dddd0004-0000-4000-8000-000000000004', expedienteId: 'cccc0001-0000-4000-8000-000000000001', expedienteCode: 'EXP-19790-2026', folioNumber: 4, name: 'Medios educativos y LMS', officialFilename: '01_19790_10_1002_03_2026_v0.2.pdf', condition: '08. Medios educativos', subseriesCode: '10.02', docTypeCode: '03', version: 'v0.2', owner: 'Ricardo Grzon Bello', date: '14 nov 2026', status: 'Devuelto', locked: false, sha256: 'c8210b34d56e78f901a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4', sizeLabel: '3,1 MB' },
];

export const INITIAL_DOCUMENT_VERSIONS: Record<string, DocumentVersionItem[]> = {
  'dddd0001-0000-4000-8000-000000000001': [
    { version: 'v0.4', date: '18 nov 2026', author: 'Laura Gómez', status: 'Borrador', changes: 'Ajuste de denominación y objetivos generales', pages: 48, sha256: '4b2f8c9a12d4e890ab45c7d10e9a23f458c091ab3d4f6e20a18c349b11772f01', sizeLabel: '4,2 MB' },
    { version: 'v0.3', date: '12 nov 2026', author: 'Laura Gómez', status: 'Devuelto', changes: 'Respuesta a observaciones de coordinación', pages: 45, sha256: '3a1f7c8a12d4e890ab45c7d10e9a23f458c091ab3d4f6e20a18c349b11770011', sizeLabel: '4,0 MB' },
  ],
  'dddd0002-0000-4000-8000-000000000002': [
    { version: 'v1.0', date: '17 nov 2026', author: 'Carlos Méndez', status: 'Aprobado', changes: 'Versión oficial aprobada', pages: 22, sha256: '9f8e1a24b7c0d3912854fa670bc9e214d81234a09f7e1c2b3a4d5e6f708192a3', sizeLabel: '2,8 MB' },
  ],
  'dddd0003-0000-4000-8000-000000000003': [
    { version: 'v0.7', date: '16 nov 2026', author: 'Diana Rojas', status: 'En revisión', changes: 'Mapa curricular y resultados de aprendizaje', pages: 36, sha256: '71c3a50e98b2d4f10c92837465ab1029384756fedcba0192837465abcdef1234', sizeLabel: '6,5 MB' },
  ],
  'dddd0004-0000-4000-8000-000000000004': [
    { version: 'v0.2', date: '14 nov 2026', author: 'Ricardo Grzon Bello', status: 'Devuelto', changes: 'Inventario de aulas y licencias LMS', pages: 17, sha256: 'c8210b34d56e78f901a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4', sizeLabel: '3,1 MB' },
  ],
};

export const INITIAL_EXPEDIENT_COMMENTS: ExpedientComment[] = [
  { documentId: 'dddd0003-0000-4000-8000-000000000003', version: 'v0.7', author: 'Ana Martínez', role: 'Coordinadora territorial', time: 'Hoy · 09:18', text: 'Validar la correspondencia entre resultados de aprendizaje, créditos y actividades académicas.' },
  { documentId: 'dddd0002-0000-4000-8000-000000000002', version: 'v1.0', author: 'Ricardo Grzon Bello', role: 'Administrador Documental', time: 'Ayer · 16:42', text: 'Versión aprobada. La evidencia de pertinencia quedó incorporada en el anexo 4.' },
  { documentId: 'dddd0004-0000-4000-8000-000000000004', version: 'v0.2', author: 'Carolina Vega', role: 'Coordinadora territorial', time: '11 nov · 14:05', text: 'Adjuntar el certificado vigente de capacidad de la plataforma virtual.' },
  { documentId: 'dddd0001-0000-4000-8000-000000000001', version: 'v0.3', author: 'Ricardo Grzon Bello', role: 'Administrador Documental', time: '8 nov · 08:54', text: 'Se devolvió para precisar la relación entre la denominación y el perfil de egreso.' },
];

export const INITIAL_REVIEW_ITEMS: ReviewItem[] = [
  { id: 'dddd0003-0000-4000-8000-000000000003', documentId: 'dddd0003-0000-4000-8000-000000000003', title: 'Contenidos curriculares y resultados de aprendizaje', program: 'Maestría en Administración Pública', author: 'Diana Rojas', sent: '16 nov 2026', step: 'Aval técnico', priority: 'Alta', region: 'Sede Central', version: 'v0.7', pages: 36, filename: '01_19790_10_1001_03_2026_v0.7.pdf', status: 'Pendiente' },
  { id: 'dddd0006-0000-4000-8000-000000000006', documentId: 'dddd0006-0000-4000-8000-000000000006', title: 'Infraestructura tecnológica y LMS', program: 'Economía Pública', author: 'Mario Rodríguez', sent: 'Ayer, 16:20', step: 'Aval técnico', priority: 'Media', region: 'Sede Central', version: 'v0.5', pages: 18, filename: '16_19771_10_1001_08_2026_v0.5.pdf', status: 'Pendiente' },
  { id: 'dddd0005-0000-4000-8000-000000000005', documentId: 'dddd0005-0000-4000-8000-000000000005', title: 'Convenios y escenarios de práctica', program: 'Administración Pública Territorial', author: 'Diana Rojas', sent: '15 nov 2026', step: 'Aval técnico', priority: 'Media', region: 'Sede Central', version: 'v0.9', pages: 24, filename: '02_1697_10_1001_06_2026_v0.9.pdf', status: 'Pendiente' },
];

export const INITIAL_REVIEW_COMMENTS: Record<string, ReviewComment[]> = {
  'dddd0003-0000-4000-8000-000000000003': [{ text: 'Validar la correspondencia entre resultados de aprendizaje, créditos y actividades académicas.', time: 'Hoy · 09:18', author: 'Ana Martínez', role: 'Coordinadora territorial' }],
};

export const INITIAL_CONTRACTORS: ContractorItem[] = [
  { name: 'Laura Gómez Rodríguez', user: 'laura.gomez', contract: 'CPS-2026-0841', program: 'Maestría en Administración Pública', region: 'Sede Central', start: '2026-01-15', end: '2026-12-31', active: true },
  { name: 'Mario Rodríguez Peña', user: 'mario.rodriguez', contract: 'CPS-2026-0712', program: 'Especialización en Gestión Pública', region: 'Tolima', start: '2026-02-01', end: '2026-12-18', active: true },
  { name: 'Diana Rojas Castillo', user: 'diana.rojas', contract: 'CPS-2026-0634', program: 'Administración Pública Territorial', region: 'Antioquia', start: '2026-01-20', end: '2026-11-30', active: true },
  { name: 'Andrés Pérez Silva', user: 'andres.perez', contract: 'CPS-2025-1190', program: 'Administración Pública', region: 'Valle del Cauca', start: '2025-02-01', end: '2026-10-31', active: false },
];

export const INITIAL_TRD_SUBSERIES: TrdSubseriesItem[] = [
  { id: 1, code: '10.01', name: 'Condiciones de programa', retentionGestion: 5, retentionCentral: 10, disposition: 'Conservación total', extensions: '.pdf · .docx · .xlsx', types: ['01 Denominación', '02 Justificación', '03 Aspectos curriculares'], example: '01_110542_10_1001_01_2026_v0.1.pdf', documentTypes: [
    { id: 1, subseriesId: 1, codeAcronym: '01', name: 'Denominación y Documento Maestro', isMandatory: true },
    { id: 2, subseriesId: 1, codeAcronym: '02', name: 'Justificación del Programa', isMandatory: true },
    { id: 3, subseriesId: 1, codeAcronym: '03', name: 'Aspectos Curriculares', isMandatory: true },
  ] },
  { id: 2, code: '10.02', name: 'Condiciones institucionales', retentionGestion: 5, retentionCentral: 10, disposition: 'Conservación total', extensions: '.pdf · .docx · .xlsx', types: ['02 Profesores', '03 Medios y recursos'], example: '01_110542_10_1002_02_2026_v0.1.pdf', documentTypes: [
    { id: 4, subseriesId: 2, codeAcronym: '02', name: 'Profesores y Vinculación', isMandatory: true },
    { id: 5, subseriesId: 2, codeAcronym: '03', name: 'Medios Educativos y LMS', isMandatory: true },
  ] },
  { id: 3, code: '10.03', name: 'Trámites SACES', retentionGestion: 5, retentionCentral: 10, disposition: 'Conservación total', extensions: '.pdf · .docx · .xlsx', types: ['01 Radicado SACES'], example: '01_110542_10_1003_01_2026_v1.0.pdf', documentTypes: [
    { id: 6, subseriesId: 3, codeAcronym: '01', name: 'Radicado SACES MEN', isMandatory: true },
  ] },
  { id: 4, code: '10.04', name: 'Índices y cierre FUID', retentionGestion: 5, retentionCentral: 10, disposition: 'Conservación total', extensions: '.pdf · .xlsx', types: ['02 FUID'], example: '01_110542_10_1004_02_2026_v1.0.xlsx', documentTypes: [
    { id: 7, subseriesId: 4, codeAcronym: '02', name: 'Formato Único de Inventario Documental (FUID)', isMandatory: true },
  ] },
  { id: 5, code: '10.05', name: 'Autoevaluación y Planes de Mejoramiento', retentionGestion: 5, retentionCentral: 10, disposition: 'Conservación total', extensions: '.pdf · .docx · .xlsx', types: ['01 Informe de autoevaluación'], example: '01_110542_10_1005_01_2026_v0.1.pdf', documentTypes: [
    { id: 8, subseriesId: 5, codeAcronym: '01', name: 'Informe de Autoevaluación', isMandatory: true },
  ] },
];

export const INITIAL_RBAC_MATRIX: RbacRow[] = [
  { role: 'Docente / Contratista', programs: 'Sí', documents: 'Crear / editar', approve: 'No', trd: 'No', closure: 'No', scope: 'Asignado' },
  { role: 'Coordinador Territorial', programs: 'Sí', documents: 'Consultar / revisar', approve: 'Sí', trd: 'No', closure: 'No', scope: 'Territorial' },
  { role: 'Líder Entornos Virtuales', programs: 'Sí', documents: 'Consultar / avalar', approve: 'Sí', trd: 'No', closure: 'No', scope: 'Nacional' },
  { role: 'Administrador Documental', programs: 'Sí', documents: 'Gestionar', approve: 'Sí', trd: 'Sí', closure: 'Sí', scope: 'Nacional' },
  { role: 'Administrador TI', programs: 'No', documents: 'Metadatos / SHA', approve: 'No', trd: 'Sí', closure: 'No', scope: 'Técnico' },
];

export const INITIAL_LEGACY_FILES: LegacyFileItem[] = [
  { id: 'LEG-001', filename: 'Informe_Final_EDITADO_v3.docx', sourcePath: '/Legado_2025/Antioquia/APT', sizeLabel: '2,4 MB', selectedExpediente: 'EXP-1697-2026', selectedSubseriesType: '10.05 · 01 Informe de autoevaluación' },
  { id: 'LEG-002', filename: 'Anexo_plataforma_moodle.pdf', sourcePath: '/Legado_2025/Sede Central/MAP', sizeLabel: '8,1 MB', selectedExpediente: 'EXP-19790-2026', selectedSubseriesType: '10.02 · 03 Medios y recursos' },
  { id: 'LEG-003', filename: 'Acta reunion noviembre.pdf', sourcePath: '/Legado_2025/Tolima/EGP', sizeLabel: '1,2 MB', selectedExpediente: 'EXP-104436-2026', selectedSubseriesType: '10.03 · 03 Comunicaciones' },
];

export const ACCREDITATION_KPI_CONTENT = {
  accredited: {
    title: 'Programas acreditados',
    subtitle: 'Acreditaciones vigentes reconocidas por el Consejo Nacional de Acreditación.',
    tone: 'green' as const,
    items: [
      { name: 'Administración Pública Territorial', meta: 'SNIES 1697 · Distancia', status: 'Vigente hasta 2029', progress: 100, action: 'Consultar resolución' },
      { name: 'Administración Pública', meta: 'SNIES 51868 · Presencial', status: 'Vigente hasta 2031', progress: 100, action: 'Consultar resolución' },
    ],
  },
  eligible: {
    title: 'Programas acreditables',
    subtitle: 'Programas que cumplen condiciones para iniciar o continuar la ruta CNA.',
    tone: 'blue' as const,
    items: [
      { name: 'Especialización en Gestión Pública', meta: 'SNIES 19771 · Distancia', status: 'Condiciones iniciales', progress: 74, action: 'Ver ruta CNA' },
      { name: 'Especialización en Finanzas Públicas', meta: 'SNIES 102617 · Virtual', status: 'Autoevaluación', progress: 61, action: 'Ver ruta CNA' },
      { name: 'Maestría en Derechos Humanos', meta: 'SNIES 105630 · Distancia', status: 'Alistamiento', progress: 38, action: 'Ver ruta CNA' },
    ],
  },
  report: {
    title: 'Informe por desarrollar',
    subtitle: 'Entregable prioritario requerido para continuar el proceso de acreditación.',
    tone: 'orange' as const,
    items: [
      { name: 'Informe de autoevaluación APT', meta: 'Administración Pública Territorial · Periodo 2026-1', status: 'Prioridad alta', progress: 61, action: 'Abrir informe' },
    ],
  },
  plans: {
    title: 'Planes de mejoramiento',
    subtitle: 'Acciones derivadas de autoevaluación con seguimiento programado.',
    tone: 'red' as const,
    items: [
      { name: 'Fortalecimiento de resultados de aprendizaje', meta: 'Administración Pública Territorial · 8 acciones', status: '5 de 8 completadas', progress: 63, action: 'Ver plan' },
      { name: 'Consolidación de producción académica', meta: 'Maestría en Administración Pública · 6 acciones', status: '4 de 6 completadas', progress: 67, action: 'Ver plan' },
    ],
  },
};
