import { FormEvent, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, MapContainer, Tooltip } from "react-leaflet";
import type { Layer, PathOptions } from "leaflet";
import type { Feature, GeoJsonObject, Geometry } from "geojson";
import colombiaDepartments from "./data/colombia-departments.json";
import teamPortraits from "./assets/esap-team.png";
import territorialCampuses from "./assets/esap-territorial-campuses.png";
import "leaflet/dist/leaflet.css";

type Page =
  | "dashboard"
  | "territorios"
  | "programas"
  | "expedientes"
  | "documentos"
  | "revision"
  | "contratistas"
  | "trd"
  | "auditoria"
  | "migracion";

type DashboardView = "registro" | "acreditacion" | "autoevaluacion";

type IconName =
  | Page
  | "bell"
  | "search"
  | "chevron"
  | "plus"
  | "download"
  | "lock"
  | "check"
  | "close"
  | "logout"
  | "shield"
  | "upload"
  | "calendar";

const navItems: { id: Page; label: string; group?: string }[] = [
  { id: "dashboard", label: "Tablero ejecutivo", group: "Gestión" },
  { id: "territorios", label: "Mapa territorial" },
  { id: "programas", label: "Programas académicos" },
  { id: "expedientes", label: "Expedientes" },
  { id: "documentos", label: "Documentos" },
  { id: "revision", label: "Bandeja de revisión", group: "Flujos" },
  { id: "contratistas", label: "Contratistas" },
  { id: "trd", label: "TRD y permisos", group: "Administración" },
  { id: "auditoria", label: "Auditoría y cierre" },
  { id: "migracion", label: "Migración" },
];

const programs = [
  { snies: "51868", name: "Administración Pública", level: "Pregrado", mode: "Presencial", region: "Sede Central", progress: 96, status: "Vigente", resolution: "4549", resolutionDate: "11 mar 2025", credits: 180, duration: 10, title: "Administrador Público", city: "Bogotá", admission: "Semestral", accredited: "Sí · Vigente", nextEvaluation: "2028-1", created: "1965", area: "Economía, administración, contaduría y afines" },
  { snies: "1697", name: "Administración Pública Territorial", level: "Pregrado", mode: "A distancia", region: "Sede Central", progress: 82, status: "Vigente", resolution: "8902", resolutionDate: "29 may 2023", credits: 156, duration: 10, title: "Administrador Público", city: "Bogotá", admission: "Semestral", accredited: "Sí · Desarrollar informe", nextEvaluation: "2026-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "116204", name: "Economía Pública", level: "Pregrado", mode: "Presencial", region: "Sede Central", progress: 91, status: "Vigente", resolution: "17745", resolutionDate: "18 sep 2023", credits: 150, duration: 9, title: "Economista Público", city: "Bogotá", admission: "Semestral", accredited: "Aún no acreditable", nextEvaluation: "2027-1", created: "2023", area: "Economía, administración, contaduría y afines" },
  { snies: "104436", name: "Maestría en Administración Pública", level: "Maestría", mode: "A distancia", region: "Sede Central", progress: 94, status: "Vigente", resolution: "11015", resolutionDate: "29 may 2025", credits: 52, duration: 4, title: "Magíster en Administración Pública", city: "Bogotá", admission: "Anual", accredited: "No acreditado", nextEvaluation: "2028-1", created: "2013", area: "Economía, administración, contaduría y afines" },
  { snies: "19790", name: "Maestría en Administración Pública", level: "Maestría", mode: "Presencial", region: "Sede Central", progress: 90, status: "Vigente", resolution: "23123", resolutionDate: "29 may 2023", credits: 57, duration: 4, title: "Magíster en Administración Pública", city: "Bogotá", admission: "Anual", accredited: "No acreditado", nextEvaluation: "2026-1", created: "2002", area: "Economía, administración, contaduría y afines" },
  { snies: "105630", name: "Maestría en Derechos Humanos, Gestión de la Transición y Posconflicto", level: "Maestría", mode: "A distancia", region: "Sede Central", progress: 88, status: "Vigente", resolution: "02055", resolutionDate: "3 ago 2026", credits: 52, duration: 4, title: "Magíster en Derechos Humanos, Gestión de la Transición y Posconflicto", city: "Bogotá", admission: "Semestral", accredited: "No acreditado", nextEvaluation: "2029-1", created: "2014", area: "Ciencias Sociales y Humanas" },
  { snies: "5144", name: "Especialización en Alta Dirección del Estado", level: "Especialización", mode: "Presencial", region: "Sede Central", progress: 86, status: "En proceso MEN", resolution: "9971", resolutionDate: "17 jun 2020", credits: 24, duration: 2, title: "Especialista en Alta Dirección del Estado", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2028-1", created: "1997", area: "Economía, administración, contaduría y afines" },
  { snies: "17598", name: "Especialización en Finanzas Públicas", level: "Especialización", mode: "A distancia", region: "Sede Central", progress: 84, status: "En proceso MEN", resolution: "10385", resolutionDate: "24 jun 2020", credits: 24, duration: 2, title: "Especialista en Finanzas Públicas", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2028-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "102617", name: "Especialización en Finanzas Públicas", level: "Especialización", mode: "Virtual", region: "Sede Central", progress: 84, status: "En proceso MEN", resolution: "10386", resolutionDate: "24 jun 2020", credits: 24, duration: 2, title: "Especialista en Finanzas Públicas", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2028-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "1703", name: "Especialización en Gerencia Social", level: "Especialización", mode: "A distancia", region: "Sede Central", progress: 80, status: "En proceso MEN", resolution: "7066", resolutionDate: "11 may 2020", credits: 24, duration: 2, title: "Especialista en Gerencia Social", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2028-1", created: "1993", area: "Economía, administración, contaduría y afines" },
  { snies: "102620", name: "Especialización en Gerencia Social", level: "Especialización", mode: "Virtual", region: "Sede Central", progress: 82, status: "En proceso MEN", resolution: "21981", resolutionDate: "24 nov 2020", credits: 24, duration: 2, title: "Especialista en Gerencia Social", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2028-1", created: "1993", area: "Economía, administración, contaduría y afines" },
  { snies: "19771", name: "Especialización en Gestión Pública", level: "Especialización", mode: "A distancia", region: "Sede Central", progress: 79, status: "En proceso MEN", resolution: "11425", resolutionDate: "2 jul 2020", credits: 24, duration: 2, title: "Especialista en Gestión Pública", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2029-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "102619", name: "Especialización en Gestión Pública", level: "Especialización", mode: "Virtual", region: "Sede Central", progress: 78, status: "En proceso MEN", resolution: "7067", resolutionDate: "11 may 2020", credits: 24, duration: 2, title: "Especialista en Gestión Pública", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2029-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "10406", name: "Especialización en Gestión y Planificación del Desarrollo Urbano y Regional", level: "Especialización", mode: "A distancia", region: "Sede Central", progress: 77, status: "En proceso MEN", resolution: "9891", resolutionDate: "17 jun 2020", credits: 24, duration: 2, title: "Especialista en Gestión y Planificación del Desarrollo Urbano y Regional", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2029-1", created: "1993", area: "Economía, administración, contaduría y afines" },
  { snies: "15794", name: "Especialización en Proyectos de Desarrollo", level: "Especialización", mode: "A distancia", region: "Sede Central", progress: 64, status: "Desarrollando documento", resolution: "17588", resolutionDate: "16 sep 2021", credits: 24, duration: 2, title: "Especialista en Proyectos de Desarrollo", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2029-1", created: "1998", area: "Economía, administración, contaduría y afines" },
  { snies: "102618", name: "Especialización en Proyectos de Desarrollo", level: "Especialización", mode: "Virtual", region: "Sede Central", progress: 76, status: "En proceso MEN", resolution: "7204", resolutionDate: "12 may 2020", credits: 24, duration: 2, title: "Especialista en Proyectos de Desarrollo", city: "Bogotá", admission: "Semestral", accredited: "No aplica", nextEvaluation: "2029-1", created: "1998", area: "Economía, administración, contaduría y afines" },
];

const programRegionColors: Record<string, string> = {
  "Sede Central": "#146499",
  "Antioquia": "#40A2D9",
  "Tolima": "#C4B49A",
  "Santander": "#EB8B09",
  "Valle del Cauca": "#235780",
};

const initialDocuments = [
  { id: 1, name: "Documento maestro del programa", condition: "01. Denominación", version: "v0.4", owner: "Laura Gómez", date: "18 nov 2026", status: "Borrador", locked: false },
  { id: 2, name: "Justificación del programa", condition: "02. Justificación", version: "v1.0", owner: "Carlos Méndez", date: "17 nov 2026", status: "Aprobado", locked: false },
  { id: 3, name: "Contenidos curriculares", condition: "03. Aspectos curriculares", version: "v0.7", owner: "Diana Rojas", date: "16 nov 2026", status: "En revisión", locked: true },
  { id: 4, name: "Medios educativos y LMS", condition: "08. Medios educativos", version: "v0.2", owner: "Ricardo Grzon Bello", date: "14 nov 2026", status: "Devuelto", locked: false },
];

const documentVersions: Record<number, { version: string; date: string; author: string; status: string; changes: string; pages: number }[]> = {
  1: [
    { version: "v0.4", date: "18 nov 2026", author: "Laura Gómez", status: "Borrador", changes: "Ajuste de denominación y objetivos generales", pages: 48 },
    { version: "v0.3", date: "12 nov 2026", author: "Laura Gómez", status: "Devuelto", changes: "Respuesta a observaciones de coordinación", pages: 45 },
    { version: "v0.2", date: "4 nov 2026", author: "Laura Gómez", status: "Borrador", changes: "Inclusión de anexos académicos", pages: 41 },
  ],
  2: [
    { version: "v1.0", date: "17 nov 2026", author: "Carlos Méndez", status: "Aprobado", changes: "Versión oficial aprobada", pages: 22 },
    { version: "v0.8", date: "10 nov 2026", author: "Carlos Méndez", status: "En revisión", changes: "Actualización del estudio de pertinencia", pages: 22 },
    { version: "v0.6", date: "29 oct 2026", author: "Carlos Méndez", status: "Devuelto", changes: "Primer ciclo de observaciones", pages: 19 },
  ],
  3: [
    { version: "v0.7", date: "16 nov 2026", author: "Diana Rojas", status: "En revisión", changes: "Mapa curricular y resultados de aprendizaje", pages: 36 },
    { version: "v0.5", date: "8 nov 2026", author: "Diana Rojas", status: "Devuelto", changes: "Ajuste de créditos y prerrequisitos", pages: 34 },
    { version: "v0.3", date: "28 oct 2026", author: "Diana Rojas", status: "Borrador", changes: "Estructura curricular inicial", pages: 31 },
  ],
  4: [
    { version: "v0.2", date: "14 nov 2026", author: "Ricardo Grzon Bello", status: "Devuelto", changes: "Inventario de aulas y licencias LMS", pages: 17 },
    { version: "v0.1", date: "2 nov 2026", author: "Ricardo Grzon Bello", status: "Borrador", changes: "Documento base", pages: 14 },
  ],
};

type ExpedientComment = { documentId: number; version: string; author: string; role: string; time: string; text: string };

const initialExpedientComments: ExpedientComment[] = [
  { documentId: 3, version: "v0.7", author: "Ana Martínez", role: "Coordinadora territorial", time: "Hoy · 09:18", text: "Validar la correspondencia entre resultados de aprendizaje, créditos y actividades académicas." },
  { documentId: 2, version: "v1.0", author: "Ricardo Grzon Bello", role: "Administrador Documental", time: "Ayer · 16:42", text: "Versión aprobada. La evidencia de pertinencia quedó incorporada en el anexo 4." },
  { documentId: 3, version: "v0.5", author: "Felipe Torres", role: "Director académico", time: "12 nov · 11:30", text: "Se requiere ajustar la secuencia de prerrequisitos antes de continuar el aval." },
  { documentId: 4, version: "v0.2", author: "Carolina Vega", role: "Coordinadora territorial", time: "11 nov · 14:05", text: "Adjuntar el certificado vigente de capacidad de la plataforma virtual." },
  { documentId: 1, version: "v0.3", author: "Ricardo Grzon Bello", role: "Administrador Documental", time: "8 nov · 08:54", text: "Se devolvió para precisar la relación entre la denominación y el perfil de egreso." },
];

const reviewItems = [
  { id: 1, title: "Plan de estudios y resultados de aprendizaje", program: "Maestría en Administración Pública", author: "Laura Gómez", sent: "Hace 2 horas", step: "Aval técnico", priority: "Alta", region: "Sede Central", version: "v0.8", pages: 32, filename: "01_19790_10_1001_03_2026_v0.8.pdf" },
  { id: 2, title: "Infraestructura tecnológica y LMS", program: "Especialización en Gestión Pública", author: "Mario Rodríguez", sent: "Ayer, 16:20", step: "Revisión territorial", priority: "Media", region: "Tolima", version: "v0.5", pages: 18, filename: "01_19771_10_1001_08_2026_v0.5.pdf" },
  { id: 3, title: "Convenios y escenarios de práctica", program: "Administración Pública Territorial", author: "Diana Rojas", sent: "15 nov 2026", step: "Archivo central", priority: "Normal", region: "Antioquia", version: "v0.9", pages: 24, filename: "01_1697_10_1001_06_2026_v0.9.pdf" },
];

const contractors = [
  { name: "Laura Gómez Rodríguez", user: "laura.gomez", contract: "CPS-2026-0841", program: "Maestría en Administración Pública", region: "Sede Central", end: "31 dic 2026", active: true },
  { name: "Mario Rodríguez Peña", user: "mario.rodriguez", contract: "CPS-2026-0712", program: "Especialización en Gestión Pública", region: "Tolima", end: "18 dic 2026", active: true },
  { name: "Diana Rojas Castillo", user: "diana.rojas", contract: "CPS-2026-0634", program: "Administración Pública Territorial", region: "Antioquia", end: "30 nov 2026", active: true },
  { name: "Andrés Pérez Silva", user: "andres.perez", contract: "CPS-2025-1190", program: "Administración Pública", region: "Valle del Cauca", end: "31 oct 2026", active: false },
];

const audits = [
  { action: "APROBACIÓN", user: "carlos.mendez", item: "Justificación del programa · v1.0", time: "18 nov 2026 · 10:42", ip: "10.24.8.142", tone: "green" },
  { action: "CHECK_OUT", user: "diana.rojas", item: "Contenidos curriculares · v0.7", time: "18 nov 2026 · 09:16", ip: "10.17.3.81", tone: "blue" },
  { action: "DEVOLUCIÓN", user: "ricardo.grzon", item: "Medios educativos y LMS · v0.2", time: "17 nov 2026 · 16:34", ip: "10.24.4.27", tone: "orange" },
  { action: "DESCARGA", user: "laura.gomez", item: "Documento maestro · v0.3", time: "17 nov 2026 · 14:08", ip: "10.24.8.96", tone: "gray" },
  { action: "INTEGRIDAD", user: "svc_sgdrc_app", item: "Barrido SMB · 1.842 archivos verificados", time: "17 nov 2026 · 02:00", ip: "Sistema", tone: "green" },
];

const qualityFactors = [
  { code: "F1", name: "Denominación", weight: 8 },
  { code: "F2", name: "Justificación", weight: 10 },
  { code: "F3", name: "Aspectos curriculares", weight: 15 },
  { code: "F4", name: "Organización académica", weight: 10 },
  { code: "F5", name: "Investigación e innovación", weight: 12 },
  { code: "F6", name: "Relación con el sector externo", weight: 8 },
  { code: "F7", name: "Profesores", weight: 15 },
  { code: "F8", name: "Medios educativos", weight: 12 },
  { code: "F9", name: "Infraestructura", weight: 10 },
];

const registrationRecords = [
  { id: "110542", name: "Maestría en Administración Pública", type: "Renovación", region: "Sede Principal", stage: 3, progress: [100, 100, 92, 88, 76, 83, 79, 68, 72] },
  { id: "102833", name: "Administración Pública Territorial", type: "Registro nuevo", region: "Antioquia", stage: 2, progress: [100, 86, 72, 61, 48, 64, 69, 55, 58] },
  { id: "106218", name: "Especialización en Gestión Pública", type: "Renovación", region: "Tolima", stage: 4, progress: [100, 100, 100, 94, 88, 96, 91, 86, 90] },
  { id: "107415", name: "Especialización en Proyectos de Desarrollo", type: "Modificación", region: "Santander", stage: 1, progress: [92, 70, 54, 43, 32, 46, 51, 38, 44] },
];

const accreditationPrograms = [
  { snies: "51868", name: "Administración Pública", mode: "Presencial", level: "Pregrado", status: "Vigente", accredited: true, resolution: "4549", lastResolution: "11 mar 2025", term: "6 años", expires: "11 mar 2031", saces: "Radicado", improvement: "Plan 6 meses entregado", progress: 86 },
  { snies: "1697", name: "Administración Pública Territorial", mode: "A distancia", level: "Pregrado", status: "Desarrollar informe", accredited: true, resolution: "8902", lastResolution: "29 may 2023", term: "6 años", expires: "29 may 2029", saces: "SACES-CNA activo", improvement: "Seguimiento de mitad de vigencia", progress: 61 },
  { snies: "116204", name: "Economía Pública", mode: "Presencial", level: "Pregrado", status: "Aún no acreditable", accredited: false, resolution: "No aplica", lastResolution: "No aplica", term: "No aplica", expires: "No aplica", saces: "No iniciado", improvement: "No aplica", progress: 24 },
  { snies: "19790", name: "Maestría en Administración Pública", mode: "Presencial", level: "Maestría", status: "Condiciones iniciales", accredited: false, resolution: "En preparación", lastResolution: "No aplica", term: "No aplica", expires: "No aplica", saces: "Pendiente", improvement: "No aplica", progress: 42 },
];

const selfEvaluationPrograms = [
  { snies: "51868", name: "Administración Pública", process: "Autorregulación · Autoevaluación", next: "2028-1", stages: ["2028-1", "2028-1", "2029-1", "2029-1"], last: "No se ha realizado", current: 0 },
  { snies: "1697", name: "Administración Pública Territorial", process: "Autoevaluación", next: "2026-1", stages: ["2026-1", "2026-1", "2027-1", "2027-1"], last: "2025", current: 2 },
  { snies: "116204", name: "Economía Pública", process: "Autorregulación · Autoevaluación", next: "2027-1", stages: ["2027-1", "2027-1", "2028-1", "2028-1"], last: "No se ha realizado", current: 1 },
  { snies: "104436", name: "Maestría en Administración Pública · Distancia", process: "Autoevaluación", next: "2028-1", stages: ["2028-1", "2028-1", "2029-1", "2029-1"], last: "No se ha realizado", current: 0 },
  { snies: "19790", name: "Maestría en Administración Pública · Presencial", process: "Autoevaluación", next: "2026-1", stages: ["2026-1", "2026-1", "2026-2", "2026-2"], last: "No se ha realizado", current: 3 },
];

const calendarMonths = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
type CalendarData = { title: string; subtitle: string; events: { month: string; day: string; title: string; detail: string; category: string; tone: string }[] };
const dashboardCalendars: Record<DashboardView, CalendarData> = {
  registro: {
    title: "Calendario de Registro Calificado",
    subtitle: "Entregas del documento maestro, revisión, cargue y seguimiento ante el MEN.",
    events: [
      { month: "ENE", day: "26", title: "Inicio de monitoreo documental", detail: "Programas con renovación activa · Monitoreo 1", category: "Documento maestro", tone: "blue" },
      { month: "FEB", day: "27", title: "Primera entrega completa", detail: "Entrega de versión consolidada por las decanaturas", category: "Entrega", tone: "green" },
      { month: "MAR", day: "16", title: "Primera revisión GGPA", detail: "Validación técnica y devolución de observaciones", category: "Revisión", tone: "orange" },
      { month: "JUN", day: "30", title: "Cierre de cargue en SACES", detail: "Validación de anexos y cierre del expediente digital", category: "SACES", tone: "red" },
      { month: "SEP", day: "18", title: "Seguimiento de proceso MEN", detail: "Control de requerimientos y subsanaciones", category: "MEN", tone: "blue" },
      { month: "NOV", day: "27", title: "Cierre anual de expedientes", detail: "Balance de radicaciones y actualización de vigencias", category: "Cierre", tone: "green" },
    ],
  },
  acreditacion: {
    title: "Calendario de Acreditación",
    subtitle: "Agenda CNA, informes de autoevaluación y planes de mejoramiento.",
    events: [
      { month: "FEB", day: "20", title: "Comité de acreditación APT", detail: "Aprobación del cronograma y responsables del informe", category: "Comité", tone: "blue" },
      { month: "ABR", day: "15", title: "Entrega de informe de autoevaluación", detail: "Administración Pública Territorial · Corte de evidencias", category: "Informe CNA", tone: "orange" },
      { month: "JUN", day: "30", title: "Radicación SACES-CNA", detail: "Cargue del informe y anexos institucionales", category: "Radicación", tone: "red" },
      { month: "AGO", day: "14", title: "Preparación de evaluación externa", detail: "Agenda de pares y verificación documental", category: "Pares", tone: "blue" },
      { month: "OCT", day: "16", title: "Seguimiento al plan de mejoramiento", detail: "Control de acciones e indicadores a mitad de vigencia", category: "Mejoramiento", tone: "green" },
      { month: "DIC", day: "04", title: "Balance anual de acreditación", detail: "Consolidación de resultados y alertas de vigencia", category: "Cierre", tone: "green" },
    ],
  },
  autoevaluacion: {
    title: "Calendario de Autoevaluación y Autorregulación",
    subtitle: "Periodos de las cuatro etapas del ciclo institucional de mejoramiento.",
    events: [
      { month: "FEB", day: "09", title: "Etapa 1 · Alistamiento", detail: "Conformación de equipos y definición de fuentes", category: "Etapa 1", tone: "blue" },
      { month: "MAR", day: "30", title: "Etapa 2 · Autoevaluación", detail: "Inicio de recolección, análisis y valoración", category: "Etapa 2", tone: "orange" },
      { month: "JUN", day: "19", title: "Corte de evidencias 2026-1", detail: "Validación de instrumentos y participación", category: "Evidencias", tone: "red" },
      { month: "AGO", day: "10", title: "Etapa 3 · Autorregulación", detail: "Formulación y priorización del plan de mejoramiento", category: "Etapa 3", tone: "blue" },
      { month: "OCT", day: "23", title: "Seguimiento de acciones", detail: "Control de metas, responsables y soportes", category: "Seguimiento", tone: "green" },
      { month: "NOV", day: "30", title: "Etapa 4 · Cierre del ciclo", detail: "Evaluación de resultados y programación del nuevo periodo", category: "Etapa 4", tone: "green" },
    ],
  },
};
const registrationHistory = [
  { territory: "central", snies: "110542", program: "Maestría en Administración Pública", resolution: "Resolución MEN 018222", obtained: "12 oct 2021", expires: "12 oct 2028", renewal: "12 oct 2027", days: 328, cycle: "Renovación" },
  { territory: "central", snies: "106104", program: "Especialización en Gestión Pública", resolution: "Resolución MEN 009841", obtained: "24 jun 2022", expires: "24 jun 2029", renewal: "24 jun 2028", days: 584, cycle: "Vigente" },
  { territory: "antioquia", snies: "102833", program: "Administración Pública Territorial", resolution: "Resolución MEN 014562", obtained: "30 may 2021", expires: "30 may 2028", renewal: "30 may 2027", days: 193, cycle: "Renovación" },
  { territory: "tolima", snies: "106218", program: "Especialización en Gestión Pública", resolution: "Resolución MEN 021304", obtained: "18 dic 2021", expires: "18 dic 2028", renewal: "18 dic 2027", days: 395, cycle: "Renovación" },
  { territory: "santander", snies: "107415", program: "Especialización en Proyectos de Desarrollo", resolution: "Resolución MEN 006742", obtained: "10 abr 2023", expires: "10 abr 2030", renewal: "10 abr 2029", days: 874, cycle: "Vigente" },
  { territory: "valle", snies: "101996", program: "Administración Pública", resolution: "Resolución MEN 003168", obtained: "15 mar 2021", expires: "15 mar 2028", renewal: "15 mar 2027", days: 117, cycle: "Renovación prioritaria" },
  { territory: "norte", snies: "104782", program: "Administración Pública Territorial", resolution: "Resolución MEN 011906", obtained: "08 ago 2022", expires: "08 ago 2029", renewal: "08 ago 2028", days: 629, cycle: "Vigente" },
  { territory: "meta", snies: "109336", program: "Especialización en Finanzas Públicas", resolution: "Resolución MEN 017541", obtained: "02 sep 2021", expires: "02 sep 2028", renewal: "02 sep 2027", days: 288, cycle: "Renovación" },
];
const expirationAlerts = [
  { tone: "red", status: "Crítico", count: 7, description: "Vencimiento menor a 180 días", programs: [
    { name: "Administración Pública", territory: "Valle del Cauca", date: "15 mar 2028", days: 117 },
    { name: "Especialización en Finanzas Públicas", territory: "Caldas", date: "09 feb 2028", days: 82 },
    { name: "Administración Pública Territorial", territory: "Chocó", date: "13 abr 2028", days: 146 },
  ] },
  { tone: "yellow", status: "Preventivo", count: 11, description: "Vencimiento entre 181 y 365 días", programs: [
    { name: "Maestría en Administración Pública", territory: "Sede Principal", date: "12 oct 2028", days: 328 },
    { name: "Especialización en Finanzas Públicas", territory: "Meta", date: "02 sep 2028", days: 288 },
    { name: "Administración Pública Territorial", territory: "Antioquia", date: "30 may 2028", days: 193 },
  ] },
  { tone: "green", status: "En tiempo", count: 24, description: "Vigencia superior a 365 días", programs: [
    { name: "Especialización en Gestión Pública", territory: "Sede Principal", date: "24 jun 2029", days: 584 },
    { name: "Administración Pública Territorial", territory: "Norte de Santander y Arauca", date: "08 ago 2029", days: 629 },
    { name: "Especialización en Proyectos de Desarrollo", territory: "Santander", date: "10 abr 2030", days: 874 },
  ] },
];

const responsibleTeamSets = [
  [
    { name: "Laura Gómez Rodríguez", role: "Docente", relation: "Docente de planta", email: "laura.gomez@esap.edu.co", avatar: 0 },
    { name: "Mario Rodríguez Peña", role: "Contratista", relation: "Contrato CPS-2026-0712", email: "mario.rodriguez@esap.edu.co", avatar: 1 },
    { name: "Ana Martínez López", role: "Coordinadora", relation: "Coordinación Territorial", email: "ana.martinez@esap.edu.co", avatar: 3 },
    { name: "Felipe Torres Vargas", role: "Director", relation: "Dirección Académica", email: "felipe.torres@esap.edu.co", avatar: 2 },
  ],
  [
    { name: "Diana Rojas Castillo", role: "Docente", relation: "Docente ocasional", email: "diana.rojas@esap.edu.co", avatar: 3 },
    { name: "Andrés Pérez Silva", role: "Contratista", relation: "Contrato CPS-2026-0841", email: "andres.perez@esap.edu.co", avatar: 2 },
    { name: "Carolina Vega Ruiz", role: "Coordinadora", relation: "Coordinación Territorial", email: "carolina.vega@esap.edu.co", avatar: 0 },
    { name: "Julián Méndez Rincón", role: "Director", relation: "Entornos Virtuales", email: "julian.mendez@esap.edu.co", avatar: 1 },
  ],
];

const territories = [
  { id: "central", name: "Sede Principal", area: "Bogotá D.C.", color: "#146499", x: 145, y: 190, progress: 91, cases: 8, alerts: 1, processes: ["Renovación Maestría en Administración Pública", "Modificación Especialización en Gestión Pública"] },
  { id: "antioquia", name: "Antioquia", area: "Antioquia", color: "#40A2D9", x: 106, y: 132, progress: 78, cases: 4, alerts: 1, processes: ["Registro nuevo APT Medellín", "Renovación Especialización en Finanzas Públicas"] },
  { id: "choco", name: "Chocó", area: "Chocó", color: "#DD5050", x: 76, y: 152, progress: 58, cases: 2, alerts: 2, processes: ["Registro nuevo APT Quibdó", "Saneamiento documental 2025"] },
  { id: "atlantico", name: "Atlántico, Cesar, Magdalena y La Guajira", area: "Caribe norte", color: "#2373B1", x: 134, y: 60, progress: 72, cases: 5, alerts: 1, processes: ["Renovación APT Barranquilla", "Modificación de cobertura territorial"] },
  { id: "bolivar", name: "Bolívar, Córdoba, Sucre y San Andrés", area: "Caribe occidental", color: "#34A66A", x: 106, y: 91, progress: 69, cases: 3, alerts: 1, processes: ["Registro nuevo APT Cartagena", "Consolidación de condiciones institucionales"] },
  { id: "boyaca", name: "Boyacá y Casanare", area: "Boyacá · Casanare", color: "#5CA7C5", x: 177, y: 164, progress: 81, cases: 3, alerts: 0, processes: ["Renovación APT Tunja", "Aval de medios educativos"] },
  { id: "caldas", name: "Caldas", area: "Caldas", color: "#9D1C5E", x: 111, y: 171, progress: 74, cases: 2, alerts: 0, processes: ["Renovación Especialización en Proyectos", "Cierre FUID 2025"] },
  { id: "cauca", name: "Cauca", area: "Cauca", color: "#672880", x: 96, y: 232, progress: 64, cases: 3, alerts: 1, processes: ["Renovación APT Popayán", "Revisión de aspectos curriculares"] },
  { id: "cundinamarca", name: "Cundinamarca", area: "Cundinamarca", color: "#95A6C4", x: 137, y: 200, progress: 86, cases: 4, alerts: 0, processes: ["Registro nuevo Especialización Territorial", "Radicación SACES en preparación"] },
  { id: "meta", name: "Meta, Guainía, Vaupés, Vichada y Amazonas", area: "Orinoquía · Amazonía", color: "#8DBA24", x: 191, y: 231, progress: 56, cases: 4, alerts: 2, processes: ["Renovación APT Villavicencio", "Migración de archivo histórico"] },
  { id: "narino", name: "Nariño y Alto Putumayo", area: "Nariño · Putumayo", color: "#058D9E", x: 79, y: 268, progress: 77, cases: 2, alerts: 0, processes: ["Renovación APT Pasto", "Validación de infraestructura regional"] },
  { id: "norte", name: "Norte de Santander y Arauca", area: "Nororiente", color: "#E9B40F", x: 191, y: 119, progress: 61, cases: 3, alerts: 2, processes: ["Renovación APT Cúcuta", "Subsanación de condición 08"] },
  { id: "eje", name: "Quindío y Risaralda", area: "Eje Cafetero", color: "#41A439", x: 101, y: 190, progress: 83, cases: 2, alerts: 0, processes: ["Modificación APT Pereira", "Cierre electrónico de expediente"] },
  { id: "santander", name: "Santander", area: "Santander", color: "#EB8B09", x: 157, y: 137, progress: 69, cases: 3, alerts: 1, processes: ["Renovación Especialización en Gestión Pública", "Aval técnico Entornos Virtuales"] },
  { id: "tolima", name: "Tolima", area: "Tolima", color: "#C4B49A", x: 122, y: 211, progress: 84, cases: 4, alerts: 1, processes: ["Radicación Especialización en Gestión Pública", "Revisión final Archivo Central"] },
  { id: "valle", name: "Valle del Cauca", area: "Valle del Cauca", color: "#235780", x: 75, y: 211, progress: 62, cases: 3, alerts: 1, processes: ["Renovación Administración Pública", "Consolidación de evidencias docentes"] },
  { id: "huila", name: "Huila, Caquetá y Putumayo", area: "Centro sur", color: "#6C8E2E", x: 135, y: 258, progress: 71, cases: 3, alerts: 1, processes: ["Registro nuevo APT Neiva", "Migración documental Caquetá"] },
];

const territoryCoordinates: Record<string, [number, number]> = {
  central: [4.711, -74.072], antioquia: [6.245, -75.574], choco: [5.695, -76.658],
  atlantico: [10.968, -74.781], bolivar: [9.304, -75.397], boyaca: [5.535, -73.367],
  caldas: [5.07, -75.513], cauca: [2.444, -76.614], cundinamarca: [4.82, -74.1],
  meta: [4.142, -73.626], narino: [1.214, -77.278], norte: [7.893, -72.508],
  eje: [4.814, -75.694], santander: [7.119, -73.123], tolima: [4.438, -75.232],
  valle: [3.452, -76.532], huila: [2.938, -75.281],
};

const departmentTerritory: Record<string, string> = {
  "AMAZONAS": "meta", "ANTIOQUIA": "antioquia", "ARAUCA": "norte", "ATLÁNTICO": "atlantico",
  "BOGOTÁ, D.C.": "central", "BOLÍVAR": "bolivar", "BOYACÁ": "boyaca", "CALDAS": "caldas",
  "CAQUETÁ": "huila", "CASANARE": "boyaca", "CAUCA": "cauca", "CESAR": "atlantico",
  "CHOCÓ": "choco", "CÓRDOBA": "bolivar", "CUNDINAMARCA": "cundinamarca", "GUAINÍA": "meta",
  "GUAVIARE": "meta", "HUILA": "huila", "LA GUAJIRA": "atlantico", "MAGDALENA": "atlantico",
  "META": "meta", "NARIÑO": "narino", "NORTE DE SANTANDER": "norte", "PUTUMAYO": "huila",
  "QUINDIO": "eje", "RISARALDA": "eje", "ARCHIPIÉLAGO DE SAN ANDRÉS, PROVIDENCIA Y SANTA CATALINA": "bolivar",
  "SANTANDER": "santander", "SUCRE": "bolivar", "TOLIMA": "tolima", "VALLE DEL CAUCA": "valle",
  "VAUPÉS": "meta", "VICHADA": "meta",
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    territorios: <><path d="M8 3 3 6v15l5-3 8 3 5-3V3l-5 3-8-3Z" /><path d="M8 3v15M16 6v15" /></>,
    programas: <><path d="M4 5.5 12 2l8 3.5-8 3.5-8-3.5Z" /><path d="M6 8v5c0 1.6 2.7 3 6 3s6-1.4 6-3V8" /><path d="M20 6v7" /></>,
    expedientes: <><path d="M3 6h7l2 2h9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" /><path d="M3 10h18" /></>,
    documentos: <><path d="M6 2h8l4 4v16H6V2Z" /><path d="M14 2v5h5M9 12h6M9 16h6" /></>,
    revision: <><path d="M4 4h16v16H4V4Z" /><path d="m8 12 2.5 2.5L16 9" /></>,
    contratistas: <><circle cx="9" cy="8" r="4" /><path d="M2 21c.5-5 3-7 7-7s6.5 2 7 7M16 6h6M19 3v6" /></>,
    trd: <><path d="M5 3v18M5 7h7M12 7v5M12 12h7M12 12v6M12 18h7" /><circle cx="5" cy="3" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="19" cy="18" r="1" /></>,
    auditoria: <><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-5" /></>,
    migracion: <><path d="M3 7h13M13 4l3 3-3 3M21 17H8M11 14l-3 3 3 3" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 21h14" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    logout: <><path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10" /></>,
    shield: <><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="M12 8v5M12 16h.01" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M5 20h14" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function EsapMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`} aria-label="ESAP">
      <svg className="brand-mark" viewBox="0 0 82 62" aria-hidden="true">
        <g className="mark-dots">
          <circle cx="41" cy="6" r="6" /><circle cx="31" cy="19" r="6" /><circle cx="51" cy="19" r="6" />
          <circle cx="21" cy="32" r="6" /><circle cx="41" cy="32" r="6" /><circle cx="61" cy="32" r="6" />
        </g>
        <g className="mark-letters">
          {[11, 31, 51, 71].map((cx) => <circle key={cx} cx={cx} cy="49" r="9" />)}
          <text x="11" y="53">E</text><text x="31" y="53">S</text><text x="51" y="53">A</text><text x="71" y="53">P</text>
        </g>
      </svg>
      {!compact && <div className="brand-copy"><strong>ESCUELA SUPERIOR<br />DE ADMINISTRACIÓN<br />PÚBLICA</strong><span>Vigilada MinEducación</span></div>}
    </div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() !== "ricardo grzon bello" || password.trim().toLowerCase() !== "ricardo grzon bello") {
      setError("El usuario o la contraseña no son correctos.");
      return;
    }
    onLogin();
  };
  const demo = () => {
    setEmail("ricardo grzon bello");
    setPassword("ricardo grzon bello");
    setError("");
  };
  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-orbits" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <div className="login-brand-top"><EsapMark /></div>
        <div className="login-message">
          <span className="product-tag">SGDRC — ESAP</span>
          <h1>Gestión documental<br />con trazabilidad total.</h1>
          <p>Una ventanilla única para proteger la memoria académica de la ESAP y asegurar cada trámite de Registro Calificado.</p>
          <div className="login-pillars">
            <span><Icon name="shield" /> Integridad SHA-256</span>
            <span><Icon name="trd" /> Cumplimiento TRD</span>
          </div>
        </div>
        <p className="login-legal">Ley 594 de 2000 · Decreto 1330 de 2019 · SACES MEN</p>
      </section>
      <section className="login-form-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="mobile-brand"><EsapMark /></div>
          <span className="form-kicker">Acceso institucional</span>
          <h2>Bienvenido al SGDRC</h2>
          <p className="form-intro">Utiliza las credenciales asignadas para el entorno SGDRC.</p>
          <label>Usuario
            <div className="field"><span>@</span><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Nombre del usuario" type="text" autoComplete="username" /></div>
          </label>
          <label>Contraseña
            <div className="field"><Icon name="lock" size={16} /><input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••" type="password" autoComplete="current-password" /></div>
          </label>
          {error && <div className="login-error">{error}</div>}
          <div className="form-options"><label className="remember"><input type="checkbox" /> Mantener sesión</label><button type="button">¿Olvidaste tu contraseña?</button></div>
          <button className="login-button" type="submit">Ingresar al sistema <span>→</span></button>
          <button className="demo-button" type="button" onClick={demo}>Completar credenciales de Ricardo</button>
          <div className="secure-note"><Icon name="shield" size={15} /><span>Conexión segura. Autenticación institucional simulada para este prototipo.</span></div>
        </form>
      </section>
    </main>
  );
}

function Badge({ children, tone = "blue" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Progress({ value }: { value: number }) {
  return <div className="progress"><i style={{ width: `${value}%` }} /></div>;
}

function RadarChart({ values }: { values: number[] }) {
  const center = 145;
  const radius = 103;
  const axes = values.length;
  const point = (index: number, scale: number) => {
    const angle = (Math.PI * 2 * index) / axes - Math.PI / 2;
    return [center + Math.cos(angle) * radius * scale, center + Math.sin(angle) * radius * scale];
  };
  const polygon = (scale: number) => Array.from({ length: axes }, (_, index) => point(index, scale).join(",")).join(" ");
  const dataPoints = values.map((value, index) => point(index, value / 100).join(",")).join(" ");
  return (
    <svg className="radar-chart" viewBox="0 0 290 290" role="img" aria-label="Diagrama radar de avance por factores">
      {[.25, .5, .75, 1].map((scale) => <polygon className="radar-ring" points={polygon(scale)} key={scale} />)}
      {values.map((_, index) => {
        const [x, y] = point(index, 1);
        return <line className="radar-axis" x1={center} y1={center} x2={x} y2={y} key={index} />;
      })}
      <polygon className="radar-area" points={dataPoints} />
      {values.map((value, index) => {
        const [x, y] = point(index, value / 100);
        const [labelX, labelY] = point(index, 1.16);
        return <g key={index}><circle className="radar-point" cx={x} cy={y} r="3.5" /><text className="radar-label" x={labelX} y={labelY}>{`F${index + 1}`}</text></g>;
      })}
    </svg>
  );
}

function Dashboard({ region, setRegion, onNavigate, initialView = "registro", accreditationSnies }: { region: string; setRegion: (v: string) => void; onNavigate: (page: Page) => void; initialView?: DashboardView; accreditationSnies?: string }) {
  const multiplier = region === "Todas las territoriales" ? 1 : .62;
  const [dashboardView, setDashboardView] = useState<DashboardView>(initialView);
  const [calendarOpen, setCalendarOpen] = useState<DashboardView | null>(null);
  const [expirationOpen, setExpirationOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState("FEB");
  const [recordId, setRecordId] = useState(registrationRecords[0].id);
  const record = registrationRecords.find((item) => item.id === recordId) ?? registrationRecords[0];
  const weightedProgress = Math.round(qualityFactors.reduce((total, factor, index) => total + factor.weight * record.progress[index], 0) / 100);
  const flowStages = ["Elaboración", "Revisión territorial", "Aval técnico", "Archivo Central", "SACES"];
  const openCalendar = (view: DashboardView = dashboardView) => {
    const calendar = dashboardCalendars[view];
    setDashboardView(view);
    setCalendarMonth(calendar.events[0].month);
    setCalendarOpen(view);
  };
  const changeDashboardView = (view: DashboardView) => {
    setDashboardView(view);
    setCalendarOpen(null);
  };
  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">Vista nacional · Programas académicos</span><h1>{dashboardView === "registro" ? "Tablero de Registro Calificado" : dashboardView === "acreditacion" ? "Tablero de Acreditación" : "Tablero de Autoevaluación y Autorregulación"}</h1><p>{dashboardView === "registro" ? "Seguimiento del documento maestro, revisiones, cargue y proceso ante el MEN." : dashboardView === "acreditacion" ? "Vigencias, resoluciones, SACES-CNA y planes de mejoramiento de programas acreditables." : "Planeación de etapas, periodos académicos y ciclos de mejoramiento continuo."}</p></div>
        <div className="dashboard-heading-actions"><label className="select-label">Territorial<select value={region} onChange={(e) => setRegion(e.target.value)}><option>Todas las territoriales</option><option>Sede Central</option><option>Antioquia</option><option>Tolima</option><option>Santander</option></select></label></div>
      </div>
      <nav className="dashboard-view-switcher" aria-label="Vistas del tablero de control">
        {([
          ["registro", "01", "Registro Calificado", "Documento maestro y MEN"],
          ["acreditacion", "02", "Acreditación", "SACES-CNA y vigencias"],
          ["autoevaluacion", "03", "Autoevaluación y Autorregulación", "Etapas y mejoramiento"],
        ] as [DashboardView, string, string, string][]).map(([view, number, title, detail]) => (
          <div className={`dashboard-view-option ${dashboardView === view ? "active" : ""}`} key={view}>
            <button className="dashboard-view-main" onClick={() => changeDashboardView(view)}><span>{number}</span><div><strong>{title}</strong><small>{detail}</small></div></button>
            <button className="dashboard-view-calendar" onClick={() => openCalendar(view)} aria-label={`Abrir calendario de ${title}`}><Icon name="calendar" size={13} /><span>Ver calendario</span></button>
          </div>
        ))}
      </nav>
      {dashboardView === "registro" ? <>
      <div className="kpi-grid">
        {([
          ["42", "Expedientes activos", "+6 este mes", "blue", "expedientes"],
          [String(Math.round(128 * multiplier)), "Documentos en revisión", "18 requieren atención", "orange", "revision"],
          [String(Math.round(89 * multiplier)), "Avance documental", "Meta nacional 85%", "green", "documentos"],
          ["7", "Alertas de vencimiento", "3 alertas críticas", "red", "alertas"],
        ] as [string, string, string, string, Page | "alertas"][]).map(([value, label, note, tone, destination], index) => (
          <button className="kpi-card kpi-card-action" key={label} onClick={() => destination === "alertas" ? setExpirationOpen(true) : onNavigate(destination)} aria-label={`Abrir ${label}`}><div className={`kpi-icon kpi-${tone}`}><Icon name={(["expedientes", "revision", "documentos", "bell"] as IconName[])[index]} /></div><div><strong>{value}{index === 2 && "%"}</strong><span>{label}</span><small>{note}</small></div><Icon name="chevron" size={14} /></button>
        ))}
      </div>
      <div className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-head"><div><h2>Avance por territorial</h2><p>Porcentaje de completitud de expedientes activos</p></div><Badge>2026</Badge></div>
          <div className="bar-chart">
            {[["Central", 91], ["Antioquia", 78], ["Tolima", 84], ["Santander", 69], ["Valle", 62], ["Meta", 56]].map(([name, value]) => (
              <div className="bar-item" key={name}><div className="bar-value">{value}%</div><div className="bar-shell"><i style={{ height: `${value}%` }} /></div><span>{name}</span></div>
            ))}
          </div>
        </article>
        <article className="panel alert-panel">
          <div className="panel-head"><div><h2>Semáforo de vencimientos</h2><p>Registros próximos a vencer</p></div><button className="link-button" onClick={() => setExpirationOpen(true)}>Ver detalle</button></div>
          <button className="donut-row deadline-trigger" onClick={() => setExpirationOpen(true)} aria-label="Abrir detalle del semáforo de vencimientos"><div className="donut"><div><strong>42</strong><span>programas</span></div></div><div className="legend"><span><i className="green" />24 En tiempo <b>57%</b></span><span><i className="yellow" />11 Preventivos <b>26%</b></span><span><i className="red" />7 Críticos <b>17%</b></span></div></button>
        </article>
        <article className="panel factor-panel">
          <div className="factor-panel-head">
            <div><span className="eyebrow">Decreto 1330 de 2019</span><h2>Ponderación de factores por Registro Calificado</h2><p>Avance documental ponderado según cada condición de calidad y etapa del flujo.</p></div>
            <label>Registro seleccionado<select value={recordId} onChange={(event) => setRecordId(event.target.value)}>{registrationRecords.map((item) => <option value={item.id} key={item.id}>{item.name} · SNIES {item.id}</option>)}</select></label>
          </div>
          <div className="record-summary">
            <div><span className="record-code">SNIES {record.id}</span><h3>{record.name}</h3><p>{record.type} · {record.region}</p></div>
            <div className="weighted-score"><strong>{weightedProgress}%</strong><span>Avance ponderado</span><small>{qualityFactors.filter((_, index) => record.progress[index] >= 85).length} de 9 factores en nivel óptimo</small></div>
          </div>
          <div className="record-flow">
            {flowStages.map((stage, index) => <div className={`record-flow-step ${index < record.stage ? "done" : index === record.stage ? "current" : ""}`} key={stage}><span>{index < record.stage ? "✓" : index + 1}</span><strong>{stage}</strong></div>)}
          </div>
          <div className="factor-content">
            <div className="radar-wrap"><RadarChart values={record.progress} /><div className="radar-key"><span><i className="actual" />Avance actual</span><span><i className="target" />Meta esperada</span></div></div>
            <div className="factor-list">
              <div className="factor-list-head"><span>Factor de calidad</span><span>Peso</span><span>Avance</span><span>Ponderado</span></div>
              {qualityFactors.map((factor, index) => {
                const value = record.progress[index];
                const contribution = (factor.weight * value / 100).toFixed(1);
                return <div className="factor-row" key={factor.code}><span><b>{factor.code}</b><span>{factor.name}</span></span><strong>{factor.weight}%</strong><div><Progress value={value} /><small>{value}%</small></div><strong className={value < 60 ? "factor-risk" : ""}>{contribution} pts</strong></div>;
              })}
            </div>
          </div>
          <div className="factor-footer"><span>La ponderación total de los factores equivale al 100% del Registro Calificado.</span><div><i /> Óptimo ≥ 85% <i /> En proceso 60–84% <i /> Requiere atención &lt; 60%</div></div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-head"><div><h2>Actividad reciente</h2><p>Últimos movimientos del sistema</p></div><button className="link-button">Ver auditoría</button></div>
          <div className="activity-list">
            {audits.slice(0, 4).map((item) => <div key={item.time}><span className={`activity-dot ${item.tone}`}><Icon name={item.action === "APROBACIÓN" ? "check" : item.action === "CHECK_OUT" ? "lock" : "documentos"} size={13} /></span><p><strong>{item.action.replace("_", " ")}</strong> · {item.item}<small>{item.user} · {item.time}</small></p></div>)}
          </div>
        </article>
      </div>
      </> : dashboardView === "acreditacion" ? <AccreditationDashboard selectedSnies={accreditationSnies} /> : <SelfEvaluationDashboard onNavigate={onNavigate} />}
      {calendarOpen && <AcademicCalendarModal calendar={dashboardCalendars[calendarOpen]} label={calendarOpen === "registro" ? "Registro Calificado" : calendarOpen === "acreditacion" ? "Acreditación" : "Autoevaluación"} tone={calendarOpen === "registro" ? "blue" : calendarOpen === "acreditacion" ? "green" : "orange"} month={calendarMonth} onMonthChange={setCalendarMonth} onClose={() => setCalendarOpen(null)} />}
      {expirationOpen && <ExpirationModal onClose={() => setExpirationOpen(false)} />}
    </>
  );
}

function ExpirationModal({ onClose }: { onClose: () => void }) {
  const [selectedDocument, setSelectedDocument] = useState<{ name: string; territory: string; date: string; days: number } | null>(null);
  if (selectedDocument) return <ExpirationDocumentViewer document={selectedDocument} onBack={() => setSelectedDocument(null)} onClose={onClose} />;
  return (
    <div className="deadline-overlay" role="presentation" onClick={onClose}>
      <section className="deadline-modal" role="dialog" aria-modal="true" aria-labelledby="deadline-title" onClick={(event) => event.stopPropagation()}>
        <header><div><span className="eyebrow">Control de vigencias · 2026</span><h2 id="deadline-title">Semáforo de vencimientos</h2><p>Detalle de registros calificados clasificados por nivel de atención.</p></div><button aria-label="Cerrar semáforo" onClick={onClose}><Icon name="close" size={17} /></button></header>
        <div className="deadline-summary">{expirationAlerts.map((group) => <article className={group.tone} key={group.status}><i /><div><strong>{group.count}</strong><span>{group.status}</span><small>{group.description}</small></div></article>)}</div>
        <div className="deadline-groups">
          {expirationAlerts.map((group) => <section key={group.status}><header><span><i className={group.tone} />{group.status}</span><strong>{group.count} programas</strong></header><div>{group.programs.map((program) => <article key={`${group.status}-${program.name}-${program.territory}`}><div><strong>{program.name}</strong><span>{program.territory}</span></div><time><small>Vence</small><strong>{program.date}</strong><span>{program.days} días</span></time><button className="deadline-document-button" onClick={() => setSelectedDocument(program)}><Icon name="documentos" size={13} />Ver PDF</button></article>)}</div><footer>Mostrando 3 de {group.count} registros</footer></section>)}
        </div>
        <footer><span>Priorice los registros críticos y preventivos para iniciar su proceso de renovación.</span><button onClick={onClose}>Cerrar detalle</button></footer>
      </section>
    </div>
  );
}

function ExpirationDocumentViewer({ document, onBack, onClose, backLabel = "Volver al semáforo" }: { document: { name: string; territory: string; date: string; days?: number; summary?: string; filename?: string }; onBack: () => void; onClose: () => void; backLabel?: string }) {
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<{ text: string; time: string }[]>([]);
  const addComment = () => {
    const text = comment.trim();
    if (!text) return;
    setComments((current) => [{ text, time: "Ahora" }, ...current]);
    setComment("");
  };
  return (
    <div className="deadline-overlay" role="presentation" onClick={onClose}>
      <section className="expiration-document-modal" role="dialog" aria-modal="true" aria-labelledby="expiration-document-title" onClick={(event) => event.stopPropagation()}>
        <header>
          <button className="document-back" onClick={onBack}><Icon name="chevron" size={13} />{backLabel}</button>
          <div><span className="eyebrow">Documento de renovación · PDF</span><h2 id="expiration-document-title">{document.name}</h2><p>{document.summary ?? `${document.territory} · Vencimiento ${document.date} · ${document.days} días restantes`}</p></div>
          <button className="document-close" aria-label="Cerrar visor" onClick={onClose}><Icon name="close" size={17} /></button>
        </header>
        <div className="expiration-document-body">
          <section className="pdf-workspace">
            <div className="pdf-toolbar"><span><Icon name="documentos" size={14} /><strong>{document.filename ?? "Documento_maestro_renovacion_v0.8.pdf"}</strong></span><div><Badge tone="orange">Versión 0.8</Badge><span>Página 1 de 24</span></div></div>
            <div className="pdf-page">
              <div className="pdf-page-brand"><EsapMark compact /><span>Documento maestro<br />Registro Calificado</span></div>
              <small>ESCUELA SUPERIOR DE ADMINISTRACIÓN PÚBLICA</small>
              <h3>{document.name}</h3>
              <p className="pdf-subtitle">Solicitud de renovación del Registro Calificado</p>
              <div className="pdf-rule" />
              <h4>1. Presentación del programa</h4>
              <p>El presente documento consolida las condiciones de calidad, evidencias académicas y soportes institucionales requeridos para el proceso de renovación ante el Ministerio de Educación Nacional.</p>
              <h4>2. Información general</h4>
              <dl><div><dt>Territorial</dt><dd>{document.territory}</dd></div><div><dt>Modalidad</dt><dd>Presencial y a distancia</dd></div><div><dt>{document.days !== undefined ? "Vigencia actual" : "Fecha de resolución"}</dt><dd>{document.days !== undefined ? `Hasta ${document.date}` : document.date}</dd></div><div><dt>Estado documental</dt><dd>En revisión técnica</dd></div></dl>
              <div className="pdf-placeholder-lines"><i /><i /><i /><i /></div>
              <footer>SGDRC · Documento controlado · Página 1</footer>
            </div>
          </section>
          <aside className="document-comments">
            <div><span className="eyebrow">Revisión colaborativa</span><h3>Comentarios</h3><p>Registra observaciones sobre esta versión del PDF.</p></div>
            <label><span>Nueva observación</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Escribe un comentario para el responsable..." /></label>
            <button className="comment-submit" onClick={addComment} disabled={!comment.trim()}><Icon name="check" size={13} />Guardar comentario</button>
            <div className="comment-history">
              {comments.length === 0 ? <div className="comment-empty"><Icon name="documentos" size={20} /><strong>Sin comentarios</strong><span>Las observaciones guardadas aparecerán aquí.</span></div> : comments.map((item, index) => <article key={`${item.time}-${index}`}><span>RG</span><div><strong>Ricardo Grzon Bello <small>{item.time}</small></strong><p>{item.text}</p></div></article>)}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

function AcademicCalendarModal({ calendar, label, tone, month, onMonthChange, onClose }: { calendar: CalendarData; label: string; tone: "blue" | "green" | "orange"; month: string; onMonthChange: (month: string) => void; onClose: () => void }) {
  const visibleEvents = calendar.events.filter((event) => event.month === month);
  return (
    <div className="calendar-overlay" role="presentation" onClick={onClose}>
      <section className="academic-calendar-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-title" onClick={(event) => event.stopPropagation()}>
        <header><div className="calendar-modal-icon"><Icon name="calendar" size={21} /></div><div><span className="eyebrow">Agenda académica 2026</span><h2 id="calendar-title">{calendar.title}</h2><p>{calendar.subtitle}</p></div><button aria-label="Cerrar calendario" onClick={onClose}><Icon name="close" size={17} /></button></header>
        <div className="calendar-modal-body">
          <div className="calendar-months">
            <div className="calendar-year"><span>Periodo académico</span><strong>2026</strong></div>
            <div className="calendar-month-grid">{calendarMonths.map((item) => {
              const count = calendar.events.filter((event) => event.month === item).length;
              return <button className={month === item ? "active" : ""} onClick={() => onMonthChange(item)} key={item}><span>{item}</span>{count > 0 && <i>{count}</i>}</button>;
            })}</div>
          </div>
          <div className="calendar-events">
            <div className="calendar-events-head"><div><span>Agenda de {month.toLowerCase()}</span><strong>{visibleEvents.length} {visibleEvents.length === 1 ? "actividad programada" : "actividades programadas"}</strong></div><Badge tone={tone}>{label}</Badge></div>
            {visibleEvents.length > 0 ? <div className="calendar-event-list">{visibleEvents.map((event) => <article key={`${event.month}-${event.day}-${event.title}`}><time><strong>{event.day}</strong><span>{event.month}</span></time><i className={event.tone} /><div><Badge tone={event.tone}>{event.category}</Badge><h3>{event.title}</h3><p>{event.detail}</p></div></article>)}</div> : <div className="calendar-empty"><Icon name="calendar" size={28} /><h3>Sin actividades programadas</h3><p>No hay actividades registradas para este mes en la agenda seleccionada.</p></div>}
          </div>
        </div>
        <footer><span><i /> Las fechas corresponden a la planeación académica del prototipo SGDRC.</span><button onClick={onClose}>Cerrar calendario</button></footer>
      </section>
    </div>
  );
}

type AccreditationKpi = "accredited" | "eligible" | "report" | "plans";

const accreditationKpiContent: Record<AccreditationKpi, { title: string; subtitle: string; tone: "blue" | "green" | "orange" | "red"; items: { name: string; meta: string; status: string; progress: number; action: string }[] }> = {
  accredited: { title: "Programas acreditados", subtitle: "Acreditaciones vigentes reconocidas por el Consejo Nacional de Acreditación.", tone: "green", items: [
    { name: "Administración Pública Territorial", meta: "SNIES 1028 · Presencial", status: "Vigente hasta 2028", progress: 100, action: "Consultar resolución" },
    { name: "Maestría en Administración Pública", meta: "SNIES 19790 · Presencial", status: "Vigente hasta 2029", progress: 100, action: "Consultar resolución" },
  ] },
  eligible: { title: "Programas acreditables", subtitle: "Programas que cumplen condiciones para iniciar o continuar la ruta CNA.", tone: "blue", items: [
    { name: "Especialización en Gestión Pública", meta: "SNIES 54012 · Distancia", status: "Condiciones iniciales", progress: 74, action: "Ver ruta CNA" },
    { name: "Especialización en Finanzas Públicas", meta: "SNIES 102247 · Virtual", status: "Autoevaluación", progress: 61, action: "Ver ruta CNA" },
    { name: "Maestría en Derechos Humanos", meta: "SNIES 109301 · Presencial", status: "Alistamiento", progress: 38, action: "Ver ruta CNA" },
  ] },
  report: { title: "Informe por desarrollar", subtitle: "Entregable prioritario requerido para continuar el proceso de acreditación.", tone: "orange", items: [
    { name: "Informe de autoevaluación APT", meta: "Administración Pública Territorial · Periodo 2026-1", status: "Prioridad alta", progress: 61, action: "Abrir informe" },
  ] },
  plans: { title: "Planes de mejoramiento", subtitle: "Acciones derivadas de autoevaluación con seguimiento programado.", tone: "red", items: [
    { name: "Fortalecimiento de resultados de aprendizaje", meta: "Administración Pública Territorial · 8 acciones", status: "5 de 8 completadas", progress: 63, action: "Ver plan" },
    { name: "Consolidación de producción académica", meta: "Maestría en Administración Pública · 6 acciones", status: "4 de 6 completadas", progress: 67, action: "Ver plan" },
  ] },
};

function AccreditationDashboard({ selectedSnies }: { selectedSnies?: string }) {
  const linkedProgram = accreditationPrograms.find((program) => program.snies === selectedSnies);
  const [selectedKpi, setSelectedKpi] = useState<AccreditationKpi | null>(null);
  return (
    <div className="control-dashboard">
      {linkedProgram && <section className="linked-accreditation-banner">
        <div><span className="eyebrow">Proceso vinculado desde Programas Académicos</span><h2>{linkedProgram.name}</h2><p>SNIES {linkedProgram.snies} · {linkedProgram.level} · {linkedProgram.mode}</p></div>
        <div><Badge tone={linkedProgram.status === "Vigente" ? "green" : "orange"}>{linkedProgram.status}</Badge><strong>{linkedProgram.progress}%</strong><span>avance del proceso</span></div>
      </section>}
      <div className="kpi-grid">
        {([
          ["2", "Programas acreditados", "Acreditación vigente", "green", "accredited"],
          ["3", "Programas acreditables", "1 inicia condiciones", "blue", "eligible"],
          ["1", "Informe por desarrollar", "APT · prioridad alta", "orange", "report"],
          ["2", "Planes de mejoramiento", "Seguimiento programado", "red", "plans"],
        ] as [string, string, string, string, AccreditationKpi][]).map(([value, label, note, tone, detail], index) => <button className="kpi-card kpi-card-action" onClick={() => setSelectedKpi(detail)} aria-label={`Abrir ${label}`} key={label}><div className={`kpi-icon kpi-${tone}`}><Icon name={(["check", "programas", "documentos", "bell"] as IconName[])[index]} /></div><div><strong>{value}</strong><span>{label}</span><small>{note}</small></div><Icon name="chevron" size={14} /></button>)}
      </div>
      <section className="accreditation-overview">
        <article className="panel accreditation-flow-panel">
          <div className="panel-head"><div><h2>Ruta nacional de acreditación</h2><p>Hitos establecidos en la guía de seguimiento académico</p></div><Badge tone="green">CNA</Badge></div>
          <div className="accreditation-flow">{["Condiciones iniciales", "Autoevaluación", "Radicación SACES-CNA", "Evaluación externa", "Resolución", "Plan de mejoramiento"].map((stage, index) => <div className={index < 3 ? "done" : index === 3 ? "current" : ""} key={stage}><span>{index < 3 ? "✓" : index + 1}</span><strong>{stage}</strong><small>{index < 3 ? "Completado" : index === 3 ? "En seguimiento" : "Pendiente"}</small></div>)}</div>
        </article>
        <article className="panel accreditation-alert">
          <span className="eyebrow">Próximo hito</span><strong>2026-1</strong><h3>Informe de autoevaluación APT</h3><p>Preparar evidencias y consolidar el informe para la renovación de acreditación.</p><div><span>Avance del informe</span><b>61%</b></div><Progress value={61} />
        </article>
      </section>
      <section className="panel accreditation-programs">
        <div className="panel-head"><div><h2>Seguimiento de programas acreditables</h2><p>Resolución, vigencia, radicación y planes de mejoramiento</p></div><Badge>{accreditationPrograms.length} programas</Badge></div>
        <div className="accreditation-list">{accreditationPrograms.map((program) => <article className={program.snies === selectedSnies ? "linked" : ""} key={program.snies}>
          <div className="accreditation-program-main"><span className="record-code">SNIES {program.snies}</span><h3>{program.name}</h3><p>{program.level} · {program.mode}</p></div>
          <div className="accreditation-status"><Badge tone={program.status === "Vigente" ? "green" : program.status === "Desarrollar informe" ? "orange" : "gray"}>{program.status}</Badge><div><Progress value={program.progress} /><b>{program.progress}%</b></div></div>
          <dl><div><dt>Resolución</dt><dd>{program.resolution}</dd></div><div><dt>Última resolución</dt><dd>{program.lastResolution}</dd></div><div><dt>Vigencia</dt><dd>{program.term}</dd></div><div><dt>Vencimiento</dt><dd>{program.expires}</dd></div><div><dt>SACES-CNA</dt><dd>{program.saces}</dd></div><div><dt>Mejoramiento</dt><dd>{program.improvement}</dd></div></dl>
        </article>)}</div>
      </section>
      {selectedKpi && <AccreditationKpiModal detail={accreditationKpiContent[selectedKpi]} onClose={() => setSelectedKpi(null)} />}
    </div>
  );
}

function AccreditationKpiModal({ detail, onClose }: { detail: (typeof accreditationKpiContent)[AccreditationKpi]; onClose: () => void }) {
  return (
    <div className="deadline-overlay" role="presentation" onClick={onClose}>
      <section className="accreditation-kpi-modal" role="dialog" aria-modal="true" aria-labelledby="accreditation-kpi-title" onClick={(event) => event.stopPropagation()}>
        <header><div className={`accreditation-kpi-icon ${detail.tone}`}><Icon name={detail.tone === "green" ? "check" : detail.tone === "orange" ? "documentos" : detail.tone === "red" ? "bell" : "programas"} size={19} /></div><div><span className="eyebrow">Tablero de Acreditación · CNA</span><h2 id="accreditation-kpi-title">{detail.title}</h2><p>{detail.subtitle}</p></div><button aria-label="Cerrar detalle" onClick={onClose}><Icon name="close" size={17} /></button></header>
        <div className="accreditation-kpi-list">{detail.items.map((item) => <article key={item.name}><div><Badge tone={detail.tone === "red" ? "orange" : detail.tone}>{item.status}</Badge><h3>{item.name}</h3><p>{item.meta}</p></div><div className="accreditation-kpi-progress"><span><small>Avance</small><strong>{item.progress}%</strong></span><Progress value={item.progress} /></div><span className="accreditation-kpi-action">{item.action}<Icon name="chevron" size={13} /></span></article>)}</div>
        <footer><span>{detail.items.length} {detail.items.length === 1 ? "registro asociado" : "registros asociados"} a esta categoría.</span><button onClick={onClose}>Cerrar detalle</button></footer>
      </section>
    </div>
  );
}

function SelfEvaluationDashboard({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <div className="control-dashboard">
      <div className="kpi-grid">
        {([
          ["5", "Programas planificados", "Periodos 2026-1 a 2029-1", "blue", "programas"],
          ["2", "Etapas activas", "Corte académico 2026-1", "orange", "revision"],
          ["1", "Programa autoevaluado", "Ciclo con cierre previsto", "green", "documentos"],
          ["3", "Sin autorregulación previa", "Requieren línea base", "red", "expedientes"],
        ] as [string, string, string, string, Page][]).map(([value, label, note, tone, destination], index) => <button className="kpi-card kpi-card-action" onClick={() => onNavigate(destination)} aria-label={`Ir a ${label}`} key={label}><div className={`kpi-icon kpi-${tone}`}><Icon name={(["programas", "revision", "check", "bell"] as IconName[])[index]} /></div><div><strong>{value}</strong><span>{label}</span><small>{note}</small></div><Icon name="chevron" size={14} /></button>)}
      </div>
      <section className="panel self-cycle-panel">
        <div className="panel-head"><div><h2>Ciclo institucional de mejoramiento continuo</h2><p>Etapas de Autoevaluación y Autorregulación definidas en el tablero guía</p></div><Badge tone="blue">4 etapas</Badge></div>
        <div className="self-cycle">{[["1", "Alistamiento", "Definición del equipo, alcance y fuentes"], ["2", "Autoevaluación", "Recolección, análisis y valoración"], ["3", "Autorregulación", "Formulación del plan de mejoramiento"], ["4", "Seguimiento", "Ejecución, evidencias y cierre del ciclo"]].map(([number, title, description], index) => <article key={number}><span>{number}</span><div><small>Etapa {number}</small><h3>{title}</h3><p>{description}</p></div>{index < 3 && <i />}</article>)}</div>
      </section>
      <section className="panel self-programs-panel">
        <div className="panel-head"><div><h2>Programación por programa académico</h2><p>Próximo proceso, periodos de las cuatro etapas y último ciclo de autorregulación</p></div><Badge tone="green">2026–2029</Badge></div>
        <div className="self-program-list">{selfEvaluationPrograms.map((program) => <article key={program.snies}>
          <header><div><span className="record-code">SNIES {program.snies}</span><h3>{program.name}</h3><p>{program.process}</p></div><div><small>Próximo proceso</small><strong>{program.next}</strong></div></header>
          <div className="self-stage-line">{program.stages.map((period, index) => <div className={index < program.current ? "done" : index === program.current ? "current" : ""} key={`${program.snies}-${index}`}><i>{index < program.current ? "✓" : index + 1}</i><span><small>Etapa {index + 1}</small><strong>{period}</strong></span></div>)}</div>
          <footer><span>Última autorregulación</span><strong>{program.last}</strong></footer>
        </article>)}</div>
      </section>
    </div>
  );
}

function Programs({ notify, onOpenAccreditation }: { notify: (message: string) => void; onOpenAccreditation: (snies: string) => void }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("Todas");
  const [selectedProgram, setSelectedProgram] = useState<ProgramItem | null>(null);
  const filtered = programs.filter((p) => (p.name.toLowerCase().includes(query.toLowerCase()) || p.snies.includes(query)) && (mode === "Todas" || p.mode === mode));
  if (selectedProgram) return <ProgramDetail program={selectedProgram} onBack={() => setSelectedProgram(null)} onOpenAccreditation={onOpenAccreditation} />;
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Gestión académica · Corte 2025</span><h1>Programas académicos</h1><p>Inventario académico consolidado según el tablero de control institucional.</p></div><button className="primary-action" onClick={() => notify("Formulario de nuevo programa habilitado")}><Icon name="plus" /> Nuevo programa</button></div>
      <div className="academic-summary">
        <article><strong>16</strong><span>Programas activos</span><small>100% de la oferta reportada</small></article>
        <article><strong>3</strong><span>Programas de pregrado</span><small>2 acreditados</small></article>
        <article><strong>3</strong><span>Maestrías</span><small>52–57 créditos</small></article>
        <article><strong>10</strong><span>Especializaciones</span><small>24 créditos</small></article>
        <article><strong>9</strong><span>Procesos MEN</span><small>Seguimiento activo</small></article>
      </div>
      <div className="toolbar"><div className="search-box"><Icon name="search" /><input placeholder="Buscar por nombre o código SNIES..." value={query} onChange={(e) => setQuery(e.target.value)} /></div><select value={mode} onChange={(e) => setMode(e.target.value)}><option>Todas</option><option>Presencial</option><option>A distancia</option><option>Virtual</option></select><button className="secondary-action"><Icon name="download" /> Exportar</button></div>
      <div className="panel table-panel academic-table"><table><thead><tr><th>Programa</th><th>Nivel / modalidad</th><th>Registro Calificado</th><th>Créditos / duración</th><th>Acreditación</th><th>Próxima autoevaluación</th><th /></tr></thead><tbody>
        {filtered.map((p) => {
          const regionalColor = programRegionColors[p.region] ?? "#146499";
          const hasAccreditationProcess = p.accredited.startsWith("Sí");
          const openProgram = () => setSelectedProgram(p);
          return <tr className="academic-program-row" tabIndex={0} role="button" aria-label={`Ver detalle de ${p.name}`} key={p.snies} onClick={openProgram} onKeyDown={(event) => { if (event.currentTarget !== event.target) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProgram(); } }}><td><strong>{p.name}</strong><small>SNIES {p.snies} · Activo</small></td><td>{p.level}<small>{p.mode} · {p.city}</small><span className="territory-program-tag compact" style={{ backgroundColor: `${regionalColor}18`, borderColor: `${regionalColor}55` }}><i style={{ backgroundColor: regionalColor }} />{p.region}</span></td><td><Badge tone={p.status === "Vigente" ? "green" : p.status === "Desarrollando documento" ? "orange" : "blue"}>{p.status}</Badge><small>Res. {p.resolution} · {p.resolutionDate}</small></td><td><strong>{p.credits} créditos</strong><small>{p.duration} periodos · {p.admission}</small></td><td><span>{p.accredited}</span>{hasAccreditationProcess && <button className="accreditation-link" onClick={(event) => { event.stopPropagation(); onOpenAccreditation(p.snies); }}>Ver proceso CNA <Icon name="chevron" size={11} /></button>}</td><td><Badge tone={p.nextEvaluation === "2026-1" ? "orange" : "gray"}>{p.nextEvaluation}</Badge></td><td><button className="row-action" aria-label={`Ver detalle de ${p.name}`} onClick={(event) => { event.stopPropagation(); openProgram(); }}>→</button></td></tr>;
        })}
      </tbody></table><div className="table-footer">Mostrando {filtered.length} de {programs.length} programas activos · Fuente: Tablero de Control de Programas Académicos</div></div>
    </>
  );
}

function ColombiaLeafletMap({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  const getTerritory = (departmentName: string) => departmentTerritory[departmentName] ?? "central";
  const styleDepartment = (feature?: Feature<Geometry, { DPTO_CNMBR: string }>): PathOptions => {
    const territoryId = getTerritory(feature?.properties?.DPTO_CNMBR ?? "");
    const territory = territories.find((item) => item.id === territoryId) ?? territories[0];
    return {
      color: territoryId === selectedId ? "#002E6D" : "#ffffff",
      weight: territoryId === selectedId ? 2.5 : 1.2,
      fillColor: territory.color,
      fillOpacity: territoryId === selectedId ? .88 : .62,
    };
  };
  const onEachDepartment = (feature: Feature<Geometry, { DPTO_CNMBR: string }>, layer: Layer) => {
    const territoryId = getTerritory(feature.properties.DPTO_CNMBR);
    const territory = territories.find((item) => item.id === territoryId) ?? territories[0];
    layer.bindTooltip(`<strong>${feature.properties.DPTO_CNMBR}</strong><br/><span>${territory.name}</span>`, { sticky: true, className: "department-tooltip" });
    layer.on("click", () => onSelect(territoryId));
  };
  return (
    <MapContainer className="leaflet-map" bounds={[[-4.5, -82], [13.7, -66.4]]} boundsOptions={{ padding: [28, 28] }} zoomControl={false} dragging={false} scrollWheelZoom={false} doubleClickZoom={false} touchZoom={false} boxZoom={false} keyboard={false} attributionControl={false}>
      <GeoJSON key={selectedId} data={colombiaDepartments as GeoJsonObject} style={styleDepartment} onEachFeature={onEachDepartment} />
      {territories.map((territory) => (
        <CircleMarker key={territory.id} center={territoryCoordinates[territory.id]} radius={territory.id === selectedId ? 9 : 6} pathOptions={{ color: "#fff", weight: territory.id === selectedId ? 3 : 2, fillColor: territory.color, fillOpacity: 1 }} eventHandlers={{ click: () => onSelect(territory.id) }}>
          <Tooltip direction="top" offset={[0, -7]}><strong>{territory.name}</strong><br /><span>{territory.cases} expedientes activos</span></Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}

function Territories({ notify }: { notify: (message: string) => void }) {
  const [selectedId, setSelectedId] = useState("central");
  const [territorySection, setTerritorySection] = useState<"mapa" | "historico">("mapa");
  const [selectedProcessIndex, setSelectedProcessIndex] = useState(0);
  const selected = territories.find((territory) => territory.id === selectedId) ?? territories[0];
  const selectedPhotoIndex = Math.max(0, territories.findIndex((territory) => territory.id === selected.id));
  const selectedPhotoColumn = selectedPhotoIndex % 5;
  const selectedPhotoRow = Math.floor(selectedPhotoIndex / 5);
  const responsibleTeam = responsibleTeamSets[selectedProcessIndex % responsibleTeamSets.length];
  const historicalEntries = registrationHistory.filter((item) => item.territory === selectedId);
  const historyTone = (days: number) => days <= 365 ? "red" : days <= 540 ? "yellow" : "green";
  const historyCounts = registrationHistory.reduce((counts, item) => ({ ...counts, [historyTone(item.days)]: counts[historyTone(item.days)] + 1 }), { green: 0, yellow: 0, red: 0 } as Record<string, number>);
  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">Cobertura nacional · 17 territoriales</span><h1>Mapa territorial ESAP</h1><p>Selecciona una territorial para consultar sus procesos de Registro Calificado.</p></div>
        <Badge tone={selected.alerts > 1 ? "red" : selected.alerts === 1 ? "orange" : "green"}>{selected.alerts ? `${selected.alerts} alertas activas` : "Sin alertas críticas"}</Badge>
      </div>
      <div className="territory-subnav"><button className={territorySection === "mapa" ? "active" : ""} onClick={() => setTerritorySection("mapa")}><Icon name="territorios" />Mapa y procesos</button><button className={territorySection === "historico" ? "active" : ""} onClick={() => setTerritorySection("historico")}><Icon name="auditoria" />Histórico de Registros Calificados</button></div>
      {territorySection === "mapa" ? <>
      <div className="territory-layout">
        <article className="panel map-panel">
          <div className="panel-head"><div><h2>Regiones y presencia institucional</h2><p>Silueta política de Colombia y colores territoriales del Manual de Identidad Visual ESAP</p></div><span className="map-hint">Selecciona una región o territorial</span></div>
          <div className="map-stage">
            <ColombiaLeafletMap selectedId={selectedId} onSelect={setSelectedId} />
            <div className="map-brand-signature"><EsapMark /></div>
            <div className="offline-map-note"><Icon name="shield" size={13} /><span>Mapa offline</span><small>MGN 2018</small></div>
            <div className="map-caption"><span style={{ background: selected.color }} /><div><small>Territorial seleccionada</small><strong>{selected.name}</strong></div></div>
          </div>
        </article>
        <aside className="panel territory-detail">
          <div className="territory-color-band" style={{ background: selected.color }} />
          <div className="territory-detail-body">
            <span className="eyebrow">Dirección territorial</span>
            <h2>{selected.name}</h2>
            <p>{selected.area}</p>
            <div
              className="territory-campus-photo"
              role="img"
              aria-label={`Sede ESAP de ${selected.name}`}
              style={{
                backgroundImage: `url(${territorialCampuses})`,
                backgroundPosition: `${selectedPhotoColumn * 25}% ${selectedPhotoRow * (100 / 3)}%`,
              }}
            >
              <div><small>Sede ESAP</small><strong>{selected.name}</strong><span>{selected.area}</span></div>
            </div>
            <div className="territory-stats">
              <div><strong>{selected.progress}%</strong><span>Avance documental</span></div>
              <div><strong>{selected.cases}</strong><span>Expedientes activos</span></div>
              <div><strong>{selected.alerts}</strong><span>Alertas</span></div>
            </div>
            <div className="regional-progress"><div><span>Completitud regional</span><b>{selected.progress}%</b></div><div className="progress"><i style={{ width: `${selected.progress}%`, background: selected.color }} /></div></div>
            <div className="regional-processes"><h3>Procesos en curso</h3>{selected.processes.map((process, index) => <button key={process} onClick={() => notify(`Abriendo proceso: ${process}`)}><span style={{ borderColor: selected.color, color: selected.color }}>{index + 1}</span><div><strong>{process}</strong><small>{index === 0 ? "En revisión documental" : "En elaboración"}</small></div><Icon name="chevron" size={14} /></button>)}</div>
            <button className="territory-button" style={{ background: selected.color }} onClick={() => notify(`Vista de procesos de ${selected.name} habilitada`)}>Ver todos los procesos <span>→</span></button>
          </div>
        </aside>
      </div>
      <section className="panel territory-team-panel">
        <div className="team-panel-head"><div><span className="eyebrow">Equipo responsable</span><h2>Responsables del Registro Calificado</h2><p>Funcionarios y colaboradores vinculados al proceso seleccionado en {selected.name}.</p></div><Badge tone="green">4 integrantes</Badge></div>
        <div className="process-selector"><span>Registro / proceso</span><div>{selected.processes.map((process, index) => <button className={selectedProcessIndex === index ? "active" : ""} onClick={() => setSelectedProcessIndex(index)} key={process}><i style={{ background: selected.color }} />{process}</button>)}</div></div>
        <div className="responsible-team-grid">{responsibleTeam.map((person) => {
          const column = person.avatar % 2;
          const row = Math.floor(person.avatar / 2);
          return <article className="responsible-card" key={person.email}><div className="staff-photo" style={{ backgroundImage: `url(${teamPortraits})`, backgroundPosition: `${column * 100}% ${row * 100}%` }}><span className={`role-indicator role-${person.role.toLowerCase()}`} /></div><div className="staff-copy"><Badge tone={person.role === "Contratista" ? "orange" : person.role === "Director" ? "blue" : person.role === "Coordinadora" ? "green" : "gray"}>{person.role}</Badge><h3>{person.name}</h3><p>{person.relation}</p><a href={`mailto:${person.email}`}>@ {person.email}</a></div></article>;
        })}</div>
      </section>
      <div className="panel regional-palette">
        <div><h2>Identidad de las territoriales</h2><p>Paleta oficial aplicada según el manual de marca ESAP.</p></div>
        <div className="palette-list">{territories.map((territory) => <button className={selectedId === territory.id ? "active" : ""} key={territory.id} onClick={() => setSelectedId(territory.id)} title={territory.name}><i style={{ background: territory.color }} /><span>{territory.name.split(",")[0].replace(" y Alto Putumayo", "")}</span></button>)}</div>
      </div>
      </> : <section className="history-section">
        <div className="history-toolbar panel">
          <div><span className="eyebrow">Seguimiento de vigencias</span><h2>Histórico territorial de Registros Calificados</h2><p>Consulta otorgamientos, vencimientos y fechas límite de radicación de renovación.</p></div>
          <label>Dirección territorial<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{territories.map((territory) => <option value={territory.id} key={territory.id}>{territory.name}</option>)}</select></label>
        </div>
        <div className="history-semaphore">
          <article><i className="green" /><div><strong>{historyCounts.green}</strong><span>En tiempo</span><small>Más de 18 meses</small></div></article>
          <article><i className="yellow" /><div><strong>{historyCounts.yellow}</strong><span>Alerta preventiva</span><small>Entre 13 y 18 meses</small></div></article>
          <article><i className="red" /><div><strong>{historyCounts.red}</strong><span>Renovación prioritaria</span><small>12 meses o menos</small></div></article>
        </div>
        <div className="panel history-panel">
          <div className="history-territory-head" style={{ borderColor: selected.color }}><div><i style={{ background: selected.color }} /><span><small>Dirección Territorial</small><strong>{selected.name}</strong></span></div><Badge tone="blue">{historicalEntries.length} registros</Badge></div>
          {historicalEntries.length === 0 ? <div className="history-empty"><Icon name="expedientes" size={30} /><h3>Sin registros históricos cargados</h3><p>Esta territorial aún no tiene ciclos de Registro Calificado asociados en la plataforma.</p></div> : <div className="history-records">{historicalEntries.map((entry) => {
            const tone = historyTone(entry.days);
            return <article className="history-record" key={`${entry.territory}-${entry.snies}`}><div className="history-record-main"><span className={`semaphore-light ${tone}`} /><div><span className="record-code">SNIES {entry.snies}</span><h3>{entry.program}</h3><p>{entry.resolution} · {entry.cycle}</p></div><div className={`days-card ${tone}`}><strong>{entry.days}</strong><span>días para enviar renovación</span></div></div><div className="registration-timeline"><div className="done"><i><Icon name="check" size={11} /></i><span><small>Registro otorgado</small><strong>{entry.obtained}</strong></span></div><div><i /><span><small>Fecha límite de renovación</small><strong>{entry.renewal}</strong></span></div><div><i /><span><small>Vencimiento del registro</small><strong>{entry.expires}</strong></span></div></div><div className="history-record-footer"><Badge tone={tone === "yellow" ? "orange" : tone}>{tone === "green" ? "En tiempo" : tone === "yellow" ? "Alerta preventiva" : "Renovación prioritaria"}</Badge><button onClick={() => notify(`Abriendo histórico del programa ${entry.program}`)}>Ver histórico completo <Icon name="chevron" size={13} /></button></div></article>;
          })}</div>}
        </div>
      </section>}
    </>
  );
}

type ProgramItem = (typeof programs)[number];
type CaseConditionState = "Aprobado" | "En revisión" | "Pendiente" | "Devuelto";

function CaseConditionStatus({ status }: { status: CaseConditionState }) {
  return <span className={`case-condition-status status-${status.toLowerCase().replace(" ", "-")}`}>{status}</span>;
}

function ProgramDetail({ program, onBack, onOpenAccreditation }: { program: ProgramItem; onBack: () => void; onOpenAccreditation: (snies: string) => void }) {
  const expedients = [
    { code: `EXP-${program.snies}-RC-2026`, name: program.status === "Vigente" ? "Renovación de registro calificado" : "Seguimiento de registro calificado", status: program.status === "Vigente" ? "En elaboración" : "En revisión", progress: program.progress },
    { code: `EXP-${program.snies}-AUTO-${program.nextEvaluation.replace("-", "")}`, name: "Autoevaluación y autorregulación", status: program.nextEvaluation === "2026-1" ? "En revisión" : "Planificado", progress: Math.max(32, program.progress - 22) },
  ];
  return (
    <>
      <button className="case-detail-back" onClick={onBack}><Icon name="chevron" size={14} />Volver a Programas académicos</button>
      <section className="case-detail-hero program-detail-hero">
        <div className="case-detail-title">
          <div><Badge tone="green">PROGRAMA ACTIVO</Badge><span>SNIES {program.snies}</span></div>
          <h1>{program.name}</h1>
          <p>{program.level} · {program.mode} · {program.region}</p>
        </div>
        {program.accredited.startsWith("Sí") && <button className="secondary-action" onClick={() => onOpenAccreditation(program.snies)}><Icon name="check" />Ver proceso de acreditación</button>}
      </section>
      <div className="case-detail-status panel program-detail-status">
        <div className="case-detail-progress"><div><span>Estado del registro calificado</span><strong>{program.progress}%</strong></div><Progress value={program.progress} /><small>Resolución {program.resolution} · {program.resolutionDate}</small></div>
        <div className="case-detail-metrics"><div><small>Nivel</small><strong>{program.level}</strong></div><div><small>Modalidad</small><strong>{program.mode}</strong></div><div><small>Sede</small><strong>{program.region}</strong></div><div><small>Código SNIES</small><strong>{program.snies}</strong></div></div>
      </div>
      <section className="panel program-information">
        <div className="panel-head"><div><span className="eyebrow">Ficha académica</span><h2>Información del programa</h2><p>Datos académicos y de aseguramiento de la calidad.</p></div><Badge tone={program.status === "Vigente" ? "green" : program.status === "Desarrollando documento" ? "orange" : "blue"}>{program.status}</Badge></div>
        <dl>
          <div><dt>Registro calificado</dt><dd>Resolución {program.resolution} · {program.resolutionDate}</dd></div>
          <div><dt>Créditos académicos</dt><dd>{program.credits} créditos</dd></div>
          <div><dt>Duración</dt><dd>{program.duration} periodos académicos</dd></div>
          <div><dt>Acreditación</dt><dd>{program.accredited}</dd></div>
          <div><dt>Próxima autoevaluación</dt><dd>{program.nextEvaluation}</dd></div>
          <div><dt>Sede</dt><dd>{program.region} · {program.city}</dd></div>
        </dl>
      </section>
      <section className="panel program-expedients">
        <div className="panel-head"><div><span className="eyebrow">Gestión documental</span><h2>Expedientes asociados</h2><p>Procesos de registro calificado y autoevaluación vinculados al programa.</p></div><Badge tone="blue">{expedients.length} expedientes</Badge></div>
        {expedients.map((expedient) => <article key={expedient.code}><span className="file-icon">EXP</span><div><small>{expedient.code}</small><strong>{expedient.name}</strong><p>{program.name} · {program.region}</p></div><div className="program-expedient-progress"><span><small>Avance documental</small><b>{expedient.progress}%</b></span><Progress value={expedient.progress} /></div><Badge tone={expedient.status === "En revisión" ? "orange" : expedient.status === "Planificado" ? "gray" : "blue"}>{expedient.status}</Badge></article>)}
      </section>
    </>
  );
}

function CaseDetail({ program, onBack, notify }: { program: ProgramItem; onBack: () => void; notify: (message: string) => void }) {
  const [section, setSection] = useState<"resumen" | "documentos" | "actividad">("resumen");
  const [previewDocument, setPreviewDocument] = useState<(typeof initialDocuments)[number] | null>(null);
  const approved = Math.max(5, Math.round(program.progress / 11));
  const pending = 9 - approved;
  const caseCode = `EXP-${program.snies}-2026`;
  const activity = [
    { title: "Documento maestro actualizado", detail: "Laura Gómez cargó la versión v0.4", time: "Hoy · 09:42", tone: "blue" },
    { title: "Condición documental aprobada", detail: "Justificación del programa pasó a versión oficial", time: "Ayer · 16:18", tone: "green" },
    { title: "Observación registrada", detail: "Coordinación territorial solicitó ajustes curriculares", time: "18 nov · 11:05", tone: "orange" },
    { title: "Expediente creado", detail: `Se inició el trámite para ${program.name}`, time: "4 nov · 08:30", tone: "gray" },
  ];
  return (
    <>
      <button className="case-detail-back" onClick={onBack}><Icon name="chevron" size={14} />Volver a expedientes</button>
      <section className="case-detail-hero">
        <div className="case-detail-title">
          <div><Badge tone="blue">RENOVACIÓN</Badge><span>{caseCode}</span></div>
          <h1>{program.name}</h1>
          <p>{program.region} · {program.mode} · SNIES {program.snies}</p>
        </div>
        <div className="case-detail-hero-actions"><button className="secondary-action" onClick={() => notify("Reporte ejecutivo del expediente preparado")}><Icon name="documentos" />Generar reporte</button><button className="primary-action" onClick={() => notify("Expediente enviado a validación documental")}><Icon name="upload" />Enviar a validación</button></div>
      </section>
      <div className="case-detail-status panel">
        <div className="case-detail-progress"><div><span>Completitud del expediente</span><strong>{program.progress}%</strong></div><Progress value={program.progress} /><small>{approved} de 9 condiciones aprobadas · {pending} pendientes</small></div>
        <div className="case-detail-metrics"><div><small>Estado actual</small><strong>En elaboración</strong></div><div><small>Responsable</small><strong>Laura Gómez</strong></div><div><small>Próximo hito</small><strong>Revisión técnica</strong></div><div><small>Resolución vigente</small><strong>{program.resolutionDate}</strong></div></div>
      </div>
      <div className="case-detail-stepper panel">
        {["Apertura", "Elaboración documental", "Revisión y aval", "Radicación SACES", "Cierre"].map((step, index) => <div className={index < 1 ? "done" : index === 1 ? "current" : ""} key={step}><i>{index < 1 ? <Icon name="check" size={11} /> : index + 1}</i><span><strong>{step}</strong><small>{index < 1 ? "Completado" : index === 1 ? "Etapa actual" : "Pendiente"}</small></span></div>)}
      </div>
      <nav className="case-detail-tabs" aria-label="Secciones del expediente">
        <button className={section === "resumen" ? "active" : ""} onClick={() => setSection("resumen")}><Icon name="dashboard" />Resumen</button>
        <button className={section === "documentos" ? "active" : ""} onClick={() => setSection("documentos")}><Icon name="documentos" />Documentos <span>{initialDocuments.length}</span></button>
        <button className={section === "actividad" ? "active" : ""} onClick={() => setSection("actividad")}><Icon name="auditoria" />Actividad</button>
      </nav>
      {section === "resumen" && <div className="case-detail-grid">
        <section className="panel case-conditions"><div className="panel-head"><div><span className="eyebrow">Condiciones de calidad</span><h2>Avance documental</h2></div><button onClick={() => setSection("documentos")}>Ver documentos <Icon name="chevron" size={13} /></button></div>{["Denominación", "Justificación", "Aspectos curriculares", "Organización de actividades académicas", "Investigación, innovación y creación", "Relación con el sector externo"].map((condition, index) => {
          const status: CaseConditionState = index < approved ? "Aprobado" : index === approved ? "En revisión" : "Pendiente";
          return <article key={condition}><span>{String(index + 1).padStart(2, "0")}</span><div className="case-condition-copy"><strong>{condition}</strong><small>{status === "Aprobado" ? "Validada por revisión técnica" : status === "En revisión" ? "En revisión documental" : status === "Devuelto" ? "Devuelta con observaciones" : "Pendiente de completar"}</small></div><CaseConditionStatus status={status} /></article>;
        })}</section>
        <aside className="case-detail-side">
          <section className="panel case-team-card"><div className="panel-head"><div><span className="eyebrow">Equipo asignado</span><h2>Responsables</h2></div></div>{[["LG", "Laura Gómez", "Líder documental"], ["CM", "Carlos Méndez", "Coordinador académico"], ["DR", "Diana Rojas", "Revisora técnica"]].map((person) => <div key={person[1]}><span>{person[0]}</span><p><strong>{person[1]}</strong><small>{person[2]}</small></p></div>)}</section>
          <section className="case-deadline-card"><Icon name="calendar" size={18} /><div><small>Fecha objetivo de radicación</small><strong>15 de febrero de 2027</strong><p>Quedan 89 días para completar el trámite.</p></div></section>
        </aside>
      </div>}
      {section === "documentos" && <section className="panel case-detail-documents">
        <div className="panel-head"><div><span className="eyebrow">Gestión documental</span><h2>Documentos del expediente</h2><p>Consulta el estado, la versión y la trazabilidad de cada condición.</p></div><button className="primary-action" onClick={() => notify("Carga documental habilitada para este expediente")}><Icon name="upload" />Cargar documento</button></div>
        <div className="case-document-list">{initialDocuments.map((document) => <article key={document.id}><span className="file-icon">PDF</span><div><strong>{document.name}</strong><small>{document.condition} · {document.owner}</small></div><div><small>Versión</small><strong>{document.version}</strong></div><Badge tone={document.status === "Aprobado" ? "green" : document.status === "Devuelto" ? "red" : document.status === "En revisión" ? "blue" : "gray"}>{document.status}</Badge><button onClick={() => setPreviewDocument(document)}>Previsualizar <Icon name="chevron" size={13} /></button></article>)}</div>
      </section>}
      {section === "actividad" && <section className="panel case-detail-activity">
        <div className="panel-head"><div><span className="eyebrow">Auditoría reciente</span><h2>Actividad del expediente</h2><p>Movimientos, decisiones y cambios de versión registrados.</p></div><Badge tone="blue">{activity.length} eventos</Badge></div>
        {activity.map((item) => <article key={item.title}><i className={item.tone}><Icon name={item.tone === "green" ? "check" : item.tone === "orange" ? "documentos" : "auditoria"} size={13} /></i><div><strong>{item.title}</strong><p>{item.detail}</p></div><time>{item.time}</time></article>)}
      </section>}
      {previewDocument && <ExpirationDocumentViewer document={{ name: previewDocument.name, territory: program.region, date: previewDocument.date, summary: `${caseCode} · ${previewDocument.condition} · ${previewDocument.status}`, filename: `${caseCode}_${previewDocument.name.replaceAll(" ", "_")}_${previewDocument.version}.pdf` }} backLabel="Volver al detalle" onBack={() => setPreviewDocument(null)} onClose={() => setPreviewDocument(null)} />}
    </>
  );
}

function Expedientes({ notify }: { notify: (message: string) => void }) {
  const [selectedProgram, setSelectedProgram] = useState<(typeof programs)[number] | null>(null);
  if (selectedProgram) return <CaseDetail program={selectedProgram} onBack={() => setSelectedProgram(null)} notify={notify} />;
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Decreto 1330 de 2019</span><h1>Expedientes de trámite</h1><p>Control del ciclo de vida hasta la radicación en SACES.</p></div><button className="primary-action" onClick={() => notify("Nuevo expediente en preparación")}><Icon name="plus" /> Abrir expediente</button></div>
      <div className="summary-strip"><span><b>42</b> Activos</span><span><b>18</b> En elaboración</span><span><b>13</b> En revisión</span><span><b>7</b> Por radicar</span><span><b>4</b> Cerrados</span></div>
      <div className="case-grid">
        {programs.slice(0, 4).map((p, index) => <article className="case-card" key={p.snies}>
          <div className="case-top"><Badge tone={index === 2 ? "orange" : "blue"}>{index === 0 ? "RENOVACIÓN" : index === 1 ? "NUEVO" : "MODIFICACIÓN"}</Badge><button>•••</button></div>
          <small>EXP-{p.snies}-2026</small><h2>{p.name}</h2><p>{p.region} · {p.mode}</p>
          <div className="case-progress"><div><span>Completitud documental</span><b>{p.progress}%</b></div><Progress value={p.progress} /></div>
          <div className="condition-counts"><span><i className="ok" /> {6 + index} aprobadas</span><span><i className="wait" /> {3 - Math.min(index, 2)} pendientes</span></div>
          <div className="case-footer"><span>Actualizado hace {index + 1} día{index ? "s" : ""}</span><button onClick={() => setSelectedProgram(p)}>Ver expediente <Icon name="chevron" size={14} /></button></div>
        </article>)}
      </div>
    </>
  );
}

type DocumentItem = (typeof initialDocuments)[number];
type DocumentVersion = (typeof documentVersions)[number][number];

function ExpedientDocumentViewer({ document, documents, versions, comments, onAddComment, onCreateVersion, onSendReview, onNavigate, onClose }: { document: DocumentItem; documents: DocumentItem[]; versions: DocumentVersion[]; comments: ExpedientComment[]; onAddComment: (documentId: number, version: string, text: string) => void; onCreateVersion: (documentId: number) => string; onSendReview: (documentId: number) => void; onNavigate: (document: DocumentItem) => void; onClose: () => void }) {
  const [selectedVersion, setSelectedVersion] = useState(versions[0]?.version ?? document.version);
  const [commentScope, setCommentScope] = useState<"document" | "expedient">("document");
  const [comment, setComment] = useState("");
  const currentVersion = versions.find((item) => item.version === selectedVersion) ?? versions[0];
  const documentIndex = documents.findIndex((item) => item.id === document.id);
  const visibleComments = commentScope === "document" ? comments.filter((item) => item.documentId === document.id) : comments;
  const addComment = () => {
    if (!comment.trim()) return;
    onAddComment(document.id, selectedVersion, comment.trim());
    setComment("");
  };
  return (
    <div className="deadline-overlay" role="presentation" onClick={onClose}>
      <section className="expedient-viewer" role="dialog" aria-modal="true" aria-labelledby="expedient-document-title" onClick={(event) => event.stopPropagation()}>
        <header>
          <div><span className="eyebrow">EXP-19790-REN-2026 · Maestría en Administración Pública</span><h2 id="expedient-document-title">{document.name}</h2><p>{document.condition} · Responsable: {document.owner}</p></div>
          <div className="expedient-position"><small>Documento</small><strong>{documentIndex + 1} de {documents.length}</strong></div>
          <button aria-label="Cerrar expediente" onClick={onClose}><Icon name="close" size={17} /></button>
        </header>
        <div className="expedient-viewer-body">
          <aside className="expedient-document-nav">
            <div><span className="eyebrow">Contenido del expediente</span><strong>{documents.length} documentos</strong></div>
            {documents.map((item, index) => <button className={item.id === document.id ? "active" : ""} onClick={() => onNavigate(item)} key={item.id}><span>{index + 1}</span><div><strong>{item.name}</strong><small>{item.condition} · {item.version}</small></div><Badge tone={item.status === "Aprobado" ? "green" : item.status === "Devuelto" ? "red" : item.status === "En revisión" ? "blue" : "gray"}>{item.status}</Badge></button>)}
          </aside>
          <section className="expedient-preview">
            <div className="expedient-version-toolbar">
              <label><span>Versión visualizada</span><select value={selectedVersion} onChange={(event) => setSelectedVersion(event.target.value)}>{versions.map((item) => <option value={item.version} key={item.version}>{item.version} · {item.date} · {item.status}</option>)}</select></label>
              <div><Badge tone={currentVersion?.status === "Aprobado" ? "green" : currentVersion?.status === "Devuelto" ? "red" : "orange"}>{currentVersion?.status}</Badge><span>{currentVersion?.pages} páginas</span></div>
            </div>
            <div className="expedient-change-summary"><Icon name="documentos" size={15} /><div><small>Cambios de {selectedVersion}</small><strong>{currentVersion?.changes}</strong></div></div>
            <div className="pdf-page expedient-pdf-page">
              <div className="pdf-page-brand"><EsapMark compact /><span>Expediente de Registro Calificado<br />Versión {selectedVersion}</span></div>
              <small>ESCUELA SUPERIOR DE ADMINISTRACIÓN PÚBLICA</small>
              <h3>{document.name}</h3>
              <p className="pdf-subtitle">{document.condition} · {currentVersion?.author}</p>
              <div className="pdf-rule" />
              <h4>1. Alcance documental</h4>
              <p>La presente versión consolida la información académica, evidencias y soportes institucionales asociados a esta condición de calidad del programa.</p>
              <h4>2. Control de versión</h4>
              <dl><div><dt>Versión</dt><dd>{selectedVersion}</dd></div><div><dt>Fecha</dt><dd>{currentVersion?.date}</dd></div><div><dt>Responsable</dt><dd>{currentVersion?.author}</dd></div><div><dt>Estado</dt><dd>{currentVersion?.status}</dd></div></dl>
              <div className="pdf-placeholder-lines"><i /><i /><i /><i /></div>
              <footer>SGDRC · Documento controlado · Página 1 de {currentVersion?.pages}</footer>
            </div>
          </section>
          <aside className="expedient-comments">
            <div className="expedient-comment-head"><span className="eyebrow">Trazabilidad colaborativa</span><h3>Comentarios</h3><p>Consulta observaciones por documento o de todo el expediente.</p></div>
            <div className="comment-scope-tabs"><button className={commentScope === "document" ? "active" : ""} onClick={() => setCommentScope("document")}>Este documento</button><button className={commentScope === "expedient" ? "active" : ""} onClick={() => setCommentScope("expedient")}>Todo el expediente</button></div>
            <label><span>Comentario para {selectedVersion}</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Escribe una observación vinculada a esta versión..." /></label>
            <button className="comment-submit" onClick={addComment} disabled={!comment.trim()}><Icon name="check" size={13} />Guardar comentario</button>
            <div className="expedient-comment-list">
              {visibleComments.length === 0 ? <div className="comment-empty"><Icon name="documentos" size={20} /><strong>Sin comentarios</strong><span>No hay observaciones para este alcance.</span></div> : visibleComments.map((entry, index) => {
                const relatedDocument = documents.find((item) => item.id === entry.documentId);
                return <article key={`${entry.documentId}-${entry.version}-${index}`}><header><span>{entry.author.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><strong>{entry.author}</strong><small>{entry.role} · {entry.time}</small></div></header>{commentScope === "expedient" && <em>{relatedDocument?.name}</em>}<b>{entry.version}</b><p>{entry.text}</p></article>;
              })}
            </div>
          </aside>
        </div>
        <footer>
          <div><button disabled={documentIndex === 0} onClick={() => onNavigate(documents[documentIndex - 1])}><Icon name="chevron" size={13} />Anterior</button><button disabled={documentIndex === documents.length - 1} onClick={() => onNavigate(documents[documentIndex + 1])}>Siguiente<Icon name="chevron" size={13} /></button></div>
          <span>Los comentarios quedan vinculados al documento y versión seleccionados.</span>
          <div><button className="secondary-action" onClick={() => setSelectedVersion(onCreateVersion(document.id))}><Icon name="plus" />Crear nueva versión</button><button className="approve-button" onClick={() => onSendReview(document.id)}><Icon name="upload" />Enviar a revisión</button></div>
        </footer>
      </section>
    </div>
  );
}

function Documents({ notify }: { notify: (message: string) => void }) {
  const [docs, setDocs] = useState(initialDocuments);
  const [versions, setVersions] = useState(documentVersions);
  const [comments, setComments] = useState(initialExpedientComments);
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(null);
  const [statusFilter, setStatusFilter] = useState("Todos los estados");
  const [versionFilter, setVersionFilter] = useState("Todas las versiones");
  const [query, setQuery] = useState("");
  const filteredDocs = docs.filter((doc) => (statusFilter === "Todos los estados" || doc.status === statusFilter) && (versionFilter === "Todas las versiones" || (versionFilter === "Con historial" ? versions[doc.id].length > 1 : doc.version.startsWith("v1."))) && `${doc.name} ${doc.condition} ${doc.owner}`.toLowerCase().includes(query.toLowerCase()));
  const toggleLock = (id: number) => {
    setDocs((items) => items.map((doc) => doc.id === id ? { ...doc, locked: !doc.locked } : doc));
    const doc = docs.find((item) => item.id === id);
    notify(doc?.locked ? "Check-in completado y nueva versión registrada" : "Check-out realizado. El documento quedó bloqueado");
  };
  const addComment = (documentId: number, version: string, text: string) => {
    setComments((current) => [{ documentId, version, text, author: "Ricardo Grzon Bello", role: "Administrador Documental", time: "Ahora" }, ...current]);
    notify("Comentario guardado y vinculado a la versión");
  };
  const createVersion = (documentId: number) => {
    const current = versions[documentId][0];
    const nextNumber = (Number.parseFloat(current.version.slice(1)) + 0.1).toFixed(1);
    const nextVersion = `v${nextNumber}`;
    const newVersion = { ...current, version: nextVersion, date: "Ahora", author: "Ricardo Grzon Bello", status: "Borrador", changes: `Nueva versión creada a partir de ${current.version}` };
    setVersions((items) => ({ ...items, [documentId]: [newVersion, ...items[documentId]] }));
    setDocs((items) => items.map((doc) => doc.id === documentId ? { ...doc, version: nextVersion, date: "Ahora", status: "Borrador" } : doc));
    setSelectedDocument((currentDocument) => currentDocument?.id === documentId ? { ...currentDocument, version: nextVersion, date: "Ahora", status: "Borrador" } : currentDocument);
    notify(`${nextVersion} creada como borrador editable`);
    return nextVersion;
  };
  const sendReview = (documentId: number) => {
    setDocs((items) => items.map((doc) => doc.id === documentId ? { ...doc, status: "En revisión" } : doc));
    setVersions((items) => ({ ...items, [documentId]: items[documentId].map((version, index) => index === 0 ? { ...version, status: "En revisión" } : version) }));
    setSelectedDocument((currentDocument) => currentDocument?.id === documentId ? { ...currentDocument, status: "En revisión" } : currentDocument);
    notify("Documento enviado al flujo de revisión y aval");
  };
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Control documental</span><h1>Documentos</h1><p>Versionamiento, integridad y edición controlada de evidencias.</p></div><button className="primary-action" onClick={() => notify("Selecciona un archivo PDF, DOCX o XLSX de hasta 250 MB")}><Icon name="upload" /> Cargar documento</button></div>
      <div className="context-banner"><div><Icon name="expedientes" /><span><small>Expediente seleccionado</small><strong>Maestría en Administración Pública · Renovación 2026</strong></span></div><button>Cambiar expediente <Icon name="chevron" size={14} /></button></div>
      <div className="toolbar document-filter-toolbar"><div className="search-box"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar documento, condición o responsable..." /></div><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>Todos los estados</option><option>Borrador</option><option>En revisión</option><option>Aprobado</option><option>Devuelto</option></select><select value={versionFilter} onChange={(event) => setVersionFilter(event.target.value)}><option>Todas las versiones</option><option>Con historial</option><option>Versión oficial</option></select><button className="secondary-action" onClick={() => { setStatusFilter("Todos los estados"); setVersionFilter("Todas las versiones"); setQuery(""); }}>Limpiar filtros</button></div>
      <div className="panel document-panel">
        <div className="document-head"><span>Documento</span><span>Versión</span><span>Responsable</span><span>Estado</span><span>Integridad</span><span>Acciones</span></div>
        {filteredDocs.length === 0 && <div className="document-filter-empty"><Icon name="search" size={24} /><strong>Sin resultados</strong><span>Ajusta los filtros para consultar otros documentos.</span></div>}
        {filteredDocs.map((doc) => <div className="document-row" key={doc.id}><button className="doc-name doc-name-button" onClick={() => setSelectedDocument(doc)}><span className="file-icon">PDF</span><p><strong>{doc.name}</strong><small>{doc.condition} · {comments.filter((item) => item.documentId === doc.id).length} comentarios</small></p></button><div><strong>{doc.version}</strong><small>{versions[doc.id].length} versiones · {doc.date}</small></div><div>{doc.owner}</div><div><Badge tone={doc.status === "Aprobado" ? "green" : doc.status === "Devuelto" ? "red" : doc.status === "En revisión" ? "blue" : "gray"}>{doc.status}</Badge></div><div className="integrity"><Icon name="shield" size={15} /><span>Verificado<small>SHA-256</small></span></div><div className="doc-actions"><button onClick={() => setSelectedDocument(doc)} title="Abrir historial y comentarios"><Icon name="documentos" /></button><button className={doc.locked ? "is-locked" : ""} onClick={() => toggleLock(doc.id)} title={doc.locked ? "Hacer check-in" : "Hacer check-out"}><Icon name={doc.locked ? "upload" : "lock"} /></button></div></div>)}
      </div>
      <div className="security-callout"><Icon name="shield" /><div><strong>Integridad documental protegida</strong><p>Cada archivo se renombra según la TRD y recibe una huella SHA-256. Las versiones oficiales no pueden ser alteradas.</p></div></div>
      {selectedDocument && <ExpedientDocumentViewer key={selectedDocument.id} document={selectedDocument} documents={docs} versions={versions[selectedDocument.id]} comments={comments} onAddComment={addComment} onCreateVersion={createVersion} onSendReview={sendReview} onNavigate={setSelectedDocument} onClose={() => setSelectedDocument(null)} />}
    </>
  );
}

type ReviewItem = (typeof reviewItems)[number];
type ReviewStatus = "Pendiente" | "Aprobado" | "Devuelto";
type ReviewComment = { text: string; time: string; author: string; role: string };

function ReviewDocumentModal({ item, comments, onAddComment, onDecision, onClose }: { item: ReviewItem; comments: ReviewComment[]; onAddComment: (text: string) => void; onDecision: (action: "aprobado" | "devuelto", comment?: string) => void; onClose: () => void }) {
  const [comment, setComment] = useState("");
  const saveComment = () => {
    if (!comment.trim()) return;
    onAddComment(comment.trim());
    setComment("");
  };
  return (
    <div className="deadline-overlay" role="presentation" onClick={onClose}>
      <section className="review-document-modal" role="dialog" aria-modal="true" aria-labelledby="review-document-title" onClick={(event) => event.stopPropagation()}>
        <header>
          <div><span className="eyebrow">Revisión documental · {item.step}</span><h2 id="review-document-title">{item.title}</h2><p>{item.program} · {item.region}</p></div>
          <div className="review-role-chip"><Icon name="shield" size={15} /><span><small>Actúas como</small><strong>Administrador Documental</strong></span></div>
          <button aria-label="Cerrar revisión" onClick={onClose}><Icon name="close" size={17} /></button>
        </header>
        <div className="review-document-body">
          <section className="pdf-workspace">
            <div className="pdf-toolbar"><span><Icon name="documentos" size={14} /><strong>{item.filename}</strong></span><div><Badge tone="orange">{item.version}</Badge><span>Página 1 de {item.pages}</span></div></div>
            <div className="pdf-page review-pdf-page">
              <div className="pdf-page-brand"><EsapMark compact /><span>Documento académico<br />Copia para revisión</span></div>
              <small>ESCUELA SUPERIOR DE ADMINISTRACIÓN PÚBLICA</small>
              <h3>{item.title}</h3>
              <p className="pdf-subtitle">{item.program}</p>
              <div className="pdf-rule" />
              <h4>1. Objeto del documento</h4>
              <p>Este documento presenta las evidencias, lineamientos y soportes académicos requeridos para validar la condición de calidad dentro del expediente institucional.</p>
              <h4>2. Datos de control</h4>
              <dl><div><dt>Responsable</dt><dd>{item.author}</dd></div><div><dt>Territorial</dt><dd>{item.region}</dd></div><div><dt>Versión</dt><dd>{item.version}</dd></div><div><dt>Etapa</dt><dd>{item.step}</dd></div></dl>
              <div className="pdf-placeholder-lines"><i /><i /><i /><i /></div>
              <footer>SGDRC · Vista controlada · Página 1 de {item.pages}</footer>
            </div>
          </section>
          <aside className="review-decision-panel">
            <section className="review-permission">
              <span><Icon name="shield" size={16} /></span>
              <div><small>Permisos del rol actual</small><strong>Comentar, devolver y aprobar</strong><p>Alcance nacional · La decisión quedará registrada en auditoría.</p></div>
            </section>
            <section className="review-route-compact">
              <small>Ruta de aprobación</small>
              {["Autor del documento", "Coordinación territorial", item.step, "Versión oficial"].map((step, index) => <div className={index < 2 ? "done" : index === 2 ? "current" : ""} key={step}><i>{index < 2 ? "✓" : index + 1}</i><span><strong>{step}</strong><small>{index < 2 ? "Completado" : index === 2 ? "Tu etapa actual" : "Siguiente etapa"}</small></span></div>)}
            </section>
            <label className="review-comment-box"><span>Comentario de revisión</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Registra hallazgos, instrucciones o la justificación de tu decisión..." /></label>
            <button className="review-save-comment" onClick={saveComment} disabled={!comment.trim()}><Icon name="documentos" size={13} />Guardar comentario sin decidir</button>
            <div className="review-comment-history">
              <small>Historial de la revisión</small>
              {comments.length === 0 ? <p>Aún no hay comentarios en esta revisión.</p> : comments.map((entry, index) => <article key={`${entry.time}-${index}`}><span>{entry.author.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><strong>{entry.author}<small>{entry.time}</small></strong><em>{entry.role}</em><p>{entry.text}</p></div></article>)}
            </div>
          </aside>
        </div>
        <footer>
          <span><Icon name="shield" size={13} />La devolución requiere una observación. La aprobación promueve el documento a versión oficial.</span>
          <div><button className="secondary-action" onClick={() => onDecision("devuelto", comment)} disabled={!comment.trim()}><Icon name="close" />Devolver con observaciones</button><button className="approve-button" onClick={() => onDecision("aprobado", comment)}><Icon name="check" />Aprobar documento</button></div>
        </footer>
      </section>
    </div>
  );
}

function Review({ notify }: { notify: (message: string) => void }) {
  const [statuses, setStatuses] = useState<Record<number, ReviewStatus>>({});
  const [selectedItem, setSelectedItem] = useState<ReviewItem | null>(null);
  const [comments, setComments] = useState<Record<number, ReviewComment[]>>({
    1: [{ text: "Se verificó la estructura general. Falta confirmar la correspondencia entre resultados de aprendizaje y asignaturas electivas.", time: "Hoy · 09:18", author: "Ana Martínez", role: "Coordinadora territorial" }],
  });
  const pending = reviewItems.filter((item) => (statuses[item.id] ?? "Pendiente") === "Pendiente").length;
  const addComment = (id: number, text: string) => {
    setComments((current) => ({ ...current, [id]: [{ text, time: "Ahora", author: "Ricardo Grzon Bello", role: "Administrador Documental" }, ...(current[id] ?? [])] }));
    notify("Comentario guardado en el historial de revisión");
  };
  const act = (item: ReviewItem, action: "aprobado" | "devuelto", comment?: string) => {
    if (comment?.trim()) addComment(item.id, comment.trim());
    setStatuses((current) => ({ ...current, [item.id]: action === "aprobado" ? "Aprobado" : "Devuelto" }));
    setSelectedItem(null);
    notify(action === "aprobado" ? "Documento aprobado y promovido a versión oficial v1.0" : "Documento devuelto al responsable con las observaciones");
  };
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Flujo tipo B · Aval técnico</span><h1>Bandeja de revisión</h1><p>Previsualiza evidencias, registra observaciones y decide según los permisos de tu rol.</p></div><div className="pending-count"><strong>{pending}</strong><span>Pendientes</span></div></div>
      <div className="review-role-banner"><span><Icon name="shield" size={18} /></span><div><small>Sesión y alcance</small><strong>Ricardo Grzon Bello · Administrador Documental</strong><p>Puedes consultar, comentar, devolver y aprobar documentos de alcance nacional.</p></div><Badge tone="green">Aprobación habilitada</Badge></div>
      <div className="review-layout"><div className="review-list">
        {reviewItems.map((item) => {
          const status = statuses[item.id] ?? "Pendiente";
          return <article className={`review-card ${status !== "Pendiente" ? "review-card-complete" : ""}`} key={item.id}><div className="review-file"><span className="file-icon">PDF</span><div><div className="review-card-badges"><Badge tone={item.priority === "Alta" ? "red" : "gray"}>{item.priority}</Badge><Badge tone={status === "Aprobado" ? "green" : status === "Devuelto" ? "red" : "blue"}>{status}</Badge></div><h2>{item.title}</h2><p>{item.program}</p></div></div><div className="review-meta"><span><small>Enviado por</small>{item.author}</span><span><small>Recibido</small>{item.sent}</span><span><small>Etapa</small>{item.step}</span></div><div className="review-actions"><span>{item.version} · {item.pages} páginas · {comments[item.id]?.length ?? 0} comentarios</span><button className="review-preview-button" onClick={() => setSelectedItem(item)}><Icon name="documentos" size={14} />{status === "Pendiente" ? "Previsualizar y revisar" : "Ver trazabilidad"}</button></div></article>;
        })}
      </div><aside className="workflow-panel"><h2>Ruta de aprobación</h2><p>Programa virtual / posgrado</p>{["Docente / Contratista", "Coordinación territorial", "Entornos Virtuales", "Archivo Central", "Versión oficial v1.0"].map((step, index) => <div className={`workflow-step ${index < 2 ? "done" : index === 2 ? "current" : ""}`} key={step}><span>{index < 2 ? "✓" : index + 1}</span><div><strong>{step}</strong><small>{index < 2 ? "Completado" : index === 2 ? "Etapa actual" : "Pendiente"}</small></div></div>)}</aside></div>
      {selectedItem && <ReviewDocumentModal item={selectedItem} comments={comments[selectedItem.id] ?? []} onAddComment={(text) => addComment(selectedItem.id, text)} onDecision={(action, comment) => act(selectedItem, action, comment)} onClose={() => setSelectedItem(null)} />}
    </>
  );
}

function Contractors({ notify }: { notify: (message: string) => void }) {
  const [showActive, setShowActive] = useState(false);
  const list = showActive ? contractors.filter((c) => c.active) : contractors;
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Control contractual</span><h1>Contratistas</h1><p>Asignaciones vigentes por programa y territorial.</p></div><button className="primary-action" onClick={() => notify("Formulario de asignación habilitado")}><Icon name="plus" /> Nueva asignación</button></div>
      <div className="contract-summary"><div><strong>24</strong><span>Contratistas activos</span></div><div><strong>31</strong><span>Asignaciones vigentes</span></div><div><strong>5</strong><span>Próximos a vencer</span></div><label><input type="checkbox" checked={showActive} onChange={(e) => setShowActive(e.target.checked)} /> Solo vigentes</label></div>
      <div className="panel table-panel"><table><thead><tr><th>Contratista</th><th>Contrato</th><th>Programa asignado</th><th>Territorial</th><th>Finalización</th><th>Estado</th></tr></thead><tbody>{list.map((c) => <tr key={c.contract}><td><div className="person-cell"><span>{c.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}</span><p><strong>{c.name}</strong><small>{c.user}@esap.edu.co</small></p></div></td><td><strong>{c.contract}</strong></td><td>{c.program}</td><td>{c.region}</td><td>{c.end}</td><td><Badge tone={c.active ? "green" : "gray"}>{c.active ? "Vigente" : "Vencido"}</Badge></td></tr>)}</tbody></table></div>
    </>
  );
}

function Trd({ notify }: { notify: (message: string) => void }) {
  const [tab, setTab] = useState<"trd" | "rbac">("trd");
  const subseries = [
    { code: "10.01", name: "Condiciones de programa", count: "9 tipos", types: ["01 Denominación", "02 Justificación", "03 Aspectos curriculares"], example: "01_110542_10_1001_01_2026_v0.1.pdf" },
    { code: "10.02", name: "Condiciones institucionales", count: "6 tipos", types: ["01 Selección de estudiantes", "02 Profesores", "03 Recursos suficientes"], example: "01_110542_10_1002_01_2026_v0.1.pdf" },
    { code: "10.03", name: "Trámites SACES", count: "4 tipos", types: ["01 Radicado SACES", "02 Resolución MEN", "03 Comunicaciones"], example: "01_110542_10_1003_01_2026_v1.0.pdf" },
    { code: "10.04", name: "Índices y cierre FUID", count: "3 tipos", types: ["01 Índice electrónico", "02 FUID", "03 Acta de cierre"], example: "01_110542_10_1004_02_2026_v1.0.xlsx" },
    { code: "10.05", name: "Autoevaluación y Planes de Mejoramiento", count: "3 tipos", types: ["01 Informe de autoevaluación", "02 Plan de mejoramiento", "03 Evidencia de seguimiento"], example: "01_110542_10_1005_01_2026_v0.1.pdf" },
  ];
  const [selectedSubseriesCode, setSelectedSubseriesCode] = useState("10.05");
  const selectedSubseries = subseries.find((item) => item.code === selectedSubseriesCode) ?? subseries[0];
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Administración documental</span><h1>TRD y control de acceso</h1><p>Parametrización archivística y matriz de permisos institucional.</p></div><button className="primary-action" onClick={() => notify(tab === "trd" ? "Nueva serie documental" : "Nueva asignación de rol")}><Icon name="plus" /> {tab === "trd" ? "Nueva serie" : "Asignar rol"}</button></div>
      <div className="tabs"><button className={tab === "trd" ? "active" : ""} onClick={() => setTab("trd")}>Tabla de Retención Documental</button><button className={tab === "rbac" ? "active" : ""} onClick={() => setTab("rbac")}>Roles y permisos (RBAC)</button></div>
      {tab === "trd" ? <div className="trd-layout"><div className="panel tree-panel"><div className="panel-head"><div><h2>Estructura documental</h2><p>Series, subseries y tipos documentales</p></div></div>
        <div className="tree"><div className="tree-root"><span>10</span><strong>Registros Calificados</strong><Badge tone="green">Activa</Badge></div>{subseries.map((item) => <button className={`tree-child ${selectedSubseries.code === item.code ? "selected" : ""}`} key={item.code} onClick={() => setSelectedSubseriesCode(item.code)}><span>{item.code}</span><p><strong>{item.name}</strong><small>{item.count} documentales</small></p><Icon name="chevron" size={14} /></button>)}</div>
      </div><aside className="panel trd-detail"><span className="eyebrow">Subserie seleccionada</span><h2>{selectedSubseries.code} {selectedSubseries.name}</h2><div className="detail-field"><span>Archivo de gestión</span><strong>5 años</strong></div><div className="detail-field"><span>Archivo central</span><strong>10 años</strong></div><div className="detail-field"><span>Disposición final</span><Badge tone="green">Conservación total</Badge></div><div className="detail-field"><span>Extensiones permitidas</span><strong>.pdf · .docx · .xlsx</strong></div><div className="trd-types"><small>Tipos documentales</small>{selectedSubseries.types.map((type) => <span key={type}>{type}</span>)}</div><div className="path-preview"><small>Nomenclatura automática oficial</small><code>{selectedSubseries.example}</code></div>{selectedSubseries.code === "10.05" && <div className="nomenclature-note"><Icon name="shield" size={16} /><p><strong>Clasificación automática activa</strong><span>Los informes de autoevaluación y las evidencias del plan se almacenarán bajo la subserie 10.05 con versión y año normalizados.</span></p></div>}</aside></div>
      : <div className="panel rbac-panel"><div className="rbac-grid rbac-head"><span>Rol institucional</span><span>Programas</span><span>Documentos</span><span>Aprobar</span><span>TRD</span><span>Cierre</span><span>Alcance</span></div>{[
        ["Docente / Contratista", "Sí", "Crear / editar", "No", "No", "No", "Asignado"],
        ["Coordinador Territorial", "Sí", "Consultar", "Sí", "No", "No", "Territorial"],
        ["Líder Entornos Virtuales", "Sí", "Consultar", "Sí", "No", "No", "Nacional"],
        ["Administrador Documental", "Sí", "Gestionar", "Sí", "Sí", "Sí", "Nacional"],
        ["Administrador TI", "No", "Metadatos", "No", "No", "No", "Técnico"],
      ].map((row) => <div className="rbac-grid" key={row[0]}>{row.map((cell, i) => i === 0 ? <strong key={cell}>{cell}</strong> : <span className={cell === "Sí" ? "permission-yes" : cell === "No" ? "permission-no" : ""} key={`${cell}${i}`}>{cell}</span>)}</div>)}</div>}
    </>
  );
}

function Audit({ notify }: { notify: (message: string) => void }) {
  const [query, setQuery] = useState("");
  const list = audits.filter((a) => `${a.action} ${a.user} ${a.item}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Trazabilidad inalterable</span><h1>Auditoría y cierre</h1><p>Registro append-only de acciones e integridad del repositorio.</p></div><button className="secondary-action" onClick={() => notify("Informe de auditoría generado")}><Icon name="download" /> Exportar informe</button></div>
      <div className="integrity-strip"><div className="integrity-score"><span><Icon name="shield" /></span><div><strong>100% íntegro</strong><small>Último barrido: hoy, 02:00</small></div></div><div><strong>1.842</strong><span>Archivos verificados</span></div><div><strong>0</strong><span>Discrepancias</span></div><div><strong>42</strong><span>Expedientes activos</span></div><button onClick={() => notify("Verificación SHA-256 iniciada en segundo plano")}>Verificar ahora</button></div>
      <div className="toolbar"><div className="search-box"><Icon name="search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por usuario, acción o documento..." /></div><select><option>Todas las acciones</option><option>Aprobación</option><option>Check-out</option><option>Descarga</option></select><input className="date-input" type="date" /></div>
      <div className="panel audit-list">{list.map((item) => <div className="audit-row" key={item.time}><span className={`audit-icon ${item.tone}`}><Icon name={item.action === "APROBACIÓN" ? "check" : item.action === "CHECK_OUT" ? "lock" : item.action === "INTEGRIDAD" ? "shield" : "documentos"} /></span><div><Badge tone={item.tone}>{item.action}</Badge><strong>{item.item}</strong><small>Usuario: {item.user} · IP: {item.ip}</small></div><time>{item.time}</time><button>Ver detalle</button></div>)}</div>
    </>
  );
}

function Migration({ notify }: { notify: (message: string) => void }) {
  const [remaining, setRemaining] = useState(18);
  const classify = () => {
    setRemaining((n) => Math.max(0, n - 1));
    notify("Archivo clasificado y movido a la estructura TRD oficial");
  };
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">Saneamiento documental</span><h1>Migración de legado</h1><p>Clasificación asistida de archivos históricos al repositorio oficial.</p></div><button className="primary-action" onClick={() => notify("Nuevo lote de migración preparado")}><Icon name="upload" /> Cargar lote</button></div>
      <div className="migration-kpis"><article><span className="migration-ring"><b>76%</b></span><div><strong>4.812</strong><p>Archivos procesados</p><small>de 6.320 detectados</small></div></article><article><Icon name="check" /><div><strong>4.794</strong><p>Clasificados automáticamente</p><small>99,6% de coincidencia</small></div></article><article><Icon name="bell" /><div><strong>{remaining}</strong><p>Pendientes de clasificar</p><small>Requieren revisión manual</small></div></article></div>
      <div className="panel migration-panel"><div className="panel-head"><div><h2>Bandeja de saneamiento</h2><p>Archivos sin tipología TRD identificada</p></div><Badge tone="orange">{remaining} pendientes</Badge></div>
        {[["Informe_Final_EDITADO_v3.docx", "Antioquia / APT", "2,4 MB"], ["Anexo_plataforma_moodle.pdf", "Sede Central / MAP", "8,1 MB"], ["Acta reunion noviembre.pdf", "Tolima / EGP", "1,2 MB"]].slice(0, Math.min(remaining, 3)).map(([file, source, size]) => <div className="migration-row" key={file}><span className="file-icon">{file.endsWith("pdf") ? "PDF" : "DOC"}</span><div><strong>{file}</strong><small>Origen: /Legado_2025/{source} · {size}</small></div><select><option>Seleccionar expediente...</option><option>Maestría en Administración Pública</option><option>Administración Pública Territorial</option></select><select><option>Tipo documental...</option><option>01. Denominación</option><option>02. Justificación</option></select><button onClick={classify}>Clasificar</button></div>)}
      </div>
    </>
  );
}

function AppShell({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<Page>("territorios");
  const [region, setRegion] = useState("Todas las territoriales");
  const [dashboardEntry, setDashboardEntry] = useState<{ view: DashboardView; accreditationSnies?: string } | null>(null);
  const [toast, setToast] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const title = navItems.find((item) => item.id === page)?.label;
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };
  const openAccreditation = (snies: string) => {
    setDashboardEntry({ view: "acreditacion", accreditationSnies: snies });
    setPage("dashboard");
    setSidebarOpen(false);
  };
  const content = useMemo(() => {
    if (page === "dashboard") return <Dashboard region={region} setRegion={setRegion} onNavigate={(destination) => { setPage(destination); setSidebarOpen(false); }} initialView={dashboardEntry?.view} accreditationSnies={dashboardEntry?.accreditationSnies} />;
    if (page === "territorios") return <Territories notify={notify} />;
    if (page === "programas") return <Programs notify={notify} onOpenAccreditation={openAccreditation} />;
    if (page === "expedientes") return <Expedientes notify={notify} />;
    if (page === "documentos") return <Documents notify={notify} />;
    if (page === "revision") return <Review notify={notify} />;
    if (page === "contratistas") return <Contractors notify={notify} />;
    if (page === "trd") return <Trd notify={notify} />;
    if (page === "auditoria") return <Audit notify={notify} />;
    return <Migration notify={notify} />;
  }, [page, region, dashboardEntry]);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand"><EsapMark compact /><div><strong>SGDRC</strong><span>Gestión documental</span></div></div>
        <nav>{navItems.map((item, index) => <div key={item.id}>{item.group && <span className="nav-group">{item.group}</span>}<button className={page === item.id ? "active" : ""} onClick={() => { if (item.id === "dashboard") setDashboardEntry(null); setPage(item.id); setSidebarOpen(false); }}><Icon name={item.id} /><span>{item.label}</span>{item.id === "revision" && <b>3</b>}</button>{index === 3 && <div className="nav-rule" />}</div>)}</nav>
        <div className="sidebar-help"><Icon name="shield" /><div><strong>Repositorio protegido</strong><span>SMB · SHA-256 activo</span></div><i /></div>
        <button className="logout-button" onClick={onLogout}><Icon name="logout" /> Cerrar sesión</button>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          <div className="breadcrumb"><span>SGDRC</span><Icon name="chevron" size={13} /><strong>{title}</strong></div>
          <div className="top-actions"><button className="top-search"><Icon name="search" /><span>Buscar en el sistema...</span><kbd>⌘ K</kbd></button><button className="notification-button"><Icon name="bell" /><i /></button><div className="user-profile"><span>RG</span><div><strong>Ricardo Grzon Bello</strong><small>Administrador Documental</small></div><Icon name="chevron" size={13} /></div></div>
        </header>
        <main className="content">{content}</main>
        <footer className="app-footer"><span>SGDRC — ESAP · Entorno de demostración</span><span>Ley 594 de 2000 · Decreto 1330 de 2019</span></footer>
      </div>
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Cerrar menú" onClick={() => setSidebarOpen(false)} />}
      {toast && <div className="toast"><Icon name="check" /><span>{toast}</span></div>}
    </div>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  return authenticated ? <AppShell onLogout={() => setAuthenticated(false)} /> : <Login onLogin={() => setAuthenticated(true)} />;
}
