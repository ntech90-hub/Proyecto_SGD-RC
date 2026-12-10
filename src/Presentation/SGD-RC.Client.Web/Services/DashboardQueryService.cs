using MudBlazor;
using SGD_RC.Shared.Dashboard;

namespace SGD_RC.Client.Web.Services;

public sealed class DashboardQueryService : IDashboardQueryService
{
    private static readonly string[] Territories =
    [
        "Todas las territoriales", "Sede Central", "Antioquia", "Tolima", "Santander"
    ];

    private static readonly QualityFactorItem[] Factors =
    [
        new("F1", "Denominación", 8),
        new("F2", "Justificación", 10),
        new("F3", "Aspectos curriculares", 15),
        new("F4", "Organización académica", 10),
        new("F5", "Investigación e innovación", 12),
        new("F6", "Relación con el sector externo", 8),
        new("F7", "Profesores", 15),
        new("F8", "Medios educativos", 12),
        new("F9", "Infraestructura", 10)
    ];

    private static readonly RegistrationRecordDto[] Records =
    [
        new("110542", "Maestría en Administración Pública", "Renovación", "Sede Principal", 3,
            [100, 100, 92, 88, 76, 83, 79, 68, 72]),
        new("102833", "Administración Pública Territorial", "Registro nuevo", "Antioquia", 2,
            [100, 86, 72, 61, 48, 64, 69, 55, 58]),
        new("106218", "Especialización en Gestión Pública", "Renovación", "Tolima", 4,
            [100, 100, 100, 94, 88, 96, 91, 86, 90]),
        new("107415", "Especialización en Proyectos de Desarrollo", "Modificación", "Santander", 1,
            [92, 70, 54, 43, 32, 46, 51, 38, 44])
    ];

    private static readonly RecentActivityDto[] Activities =
    [
        new("APROBACIÓN", "Justificación del programa · v1.0", "carlos.mendez", "18 nov 2026 · 10:42", "10.24.8.142", "Success"),
        new("CHECK OUT", "Contenidos curriculares · v0.7", "diana.rojas", "18 nov 2026 · 09:16", "10.17.3.81", "Info"),
        new("DEVOLUCIÓN", "Medios educativos y LMS · v0.2", "ricardo.grzon", "17 nov 2026 · 16:34", "10.24.4.27", "Warning"),
        new("DESCARGA", "Documento maestro · v0.3", "laura.gomez", "17 nov 2026 · 14:08", "10.24.8.96", "Default")
    ];

    private static readonly AccreditationProgramDto[] AccPrograms =
    [
        new("51868", "Administración Pública", "Pregrado", "Presencial", "Vigente",
            "4549", "11 mar 2025", "6 años", "11 mar 2031", "Radicado", "Plan 6 meses entregado", 86),
        new("1697", "Administración Pública Territorial", "Pregrado", "A distancia", "Desarrollar informe",
            "8902", "29 may 2023", "6 años", "29 may 2029", "SACES-CNA activo", "Seguimiento de mitad de vigencia", 61),
        new("116204", "Economía Pública", "Pregrado", "Presencial", "Aún no acreditable",
            "No aplica", "No aplica", "No aplica", "No aplica", "No iniciado", "No aplica", 24),
        new("19790", "Maestría en Administración Pública", "Maestría", "Presencial", "Condiciones iniciales",
            "En preparación", "No aplica", "No aplica", "No aplica", "Pendiente", "No aplica", 42)
    ];

    private static readonly SelfEvaluationProgramDto[] SelfPrograms =
    [
        new("51868", "Administración Pública", "Autorregulación · Autoevaluación", "2028-1",
            ["2028-1", "2028-1", "2029-1", "2029-1"], "No se ha realizado", 0),
        new("1697", "Administración Pública Territorial", "Autoevaluación", "2026-1",
            ["2026-1", "2026-1", "2027-1", "2027-1"], "2025", 2),
        new("116204", "Economía Pública", "Autorregulación · Autoevaluación", "2027-1",
            ["2027-1", "2027-1", "2028-1", "2028-1"], "No se ha realizado", 1),
        new("104436", "Maestría en Administración Pública · Distancia", "Autoevaluación", "2028-1",
            ["2028-1", "2028-1", "2029-1", "2029-1"], "No se ha realizado", 0),
        new("19790", "Maestría en Administración Pública · Presencial", "Autoevaluación", "2026-1",
            ["2026-1", "2026-1", "2026-2", "2026-2"], "No se ha realizado", 3)
    ];

    public IReadOnlyList<string> GetTerritories() => Territories;

    public IReadOnlyList<DashboardKpiItem> GetKpis(DashboardViewType view, string region)
    {
        var factor = region == "Todas las territoriales" ? 1.0 : 0.62;

        return view switch
        {
            DashboardViewType.Registro =>
            [
                new("42", "Expedientes activos", "+6 este mes", Icons.Material.Filled.Folder, Color.Primary, "expedientes"),
                new($"{(int)Math.Round(128 * factor)}", "Documentos en revisión", "18 requieren atención", Icons.Material.Filled.FactCheck, Color.Warning, "revision"),
                new($"{(int)Math.Round(89 * factor)}%", "Avance documental", "Meta nacional 85%", Icons.Material.Filled.Description, Color.Success, "documentos"),
                new("7", "Alertas de vencimiento", "3 alertas críticas", Icons.Material.Filled.NotificationsActive, Color.Error, "alertas")
            ],
            DashboardViewType.Acreditacion =>
            [
                new("2", "Programas acreditados", "Acreditación vigente", Icons.Material.Filled.Verified, Color.Success, "accredited"),
                new("3", "Programas acreditables", "1 inicia condiciones", Icons.Material.Filled.School, Color.Primary, "eligible"),
                new("1", "Informe por desarrollar", "APT · prioridad alta", Icons.Material.Filled.Assignment, Color.Warning, "report"),
                new("2", "Planes de mejoramiento", "Seguimiento programado", Icons.Material.Filled.TrendingUp, Color.Error, "plans")
            ],
            _ =>
            [
                new("5", "Programas planificados", "Periodos 2026-1 a 2029-1", Icons.Material.Filled.School, Color.Primary, "programas"),
                new("2", "Etapas activas", "Corte académico 2026-1", Icons.Material.Filled.FactCheck, Color.Warning, "revision"),
                new("1", "Programa autoevaluado", "Ciclo con cierre previsto", Icons.Material.Filled.CheckCircle, Color.Success, "documentos"),
                new("3", "Sin autorregulación previa", "Requieren línea base", Icons.Material.Filled.NotificationsNone, Color.Error, "expedientes")
            ]
        };
    }

    public IReadOnlyList<TerritorialProgressItem> GetTerritorialProgress() =>
    [
        new("Central", 91), new("Antioquia", 78), new("Tolima", 84),
        new("Santander", 69), new("Valle", 62), new("Meta", 56)
    ];

    public IReadOnlyList<QualityFactorItem> GetQualityFactors() => Factors;

    public IReadOnlyList<RegistrationRecordDto> GetRegistrationRecords() => Records;

    public IReadOnlyList<RecentActivityDto> GetRecentActivities(int take = 4) =>
        Activities.Take(take).ToList();

    public IReadOnlyList<AccreditationProgramDto> GetAccreditationPrograms() => AccPrograms;

    public IReadOnlyList<SelfEvaluationProgramDto> GetSelfEvaluationPrograms() => SelfPrograms;

    public AcademicCalendarDto GetCalendar(DashboardViewType view) => view switch
    {
        DashboardViewType.Acreditacion => new(
            "Calendario de Acreditación",
            "Agenda CNA, informes de autoevaluación y planes de mejoramiento.",
            "Acreditación",
            MudBlazor.Color.Success,
              [
                new("FEB", "20", "Comité de acreditación APT", "Aprobación del cronograma y responsables del informe", "Comité", MudBlazor.Color.Primary),
                new("ABR", "15", "Entrega de informe de autoevaluación", "Administración Pública Territorial · Corte de evidencias", "Informe CNA", MudBlazor.Color.Warning),
                new("JUN", "30", "Radicación SACES-CNA", "Cargue del informe y anexos institucionales", "Radicación", MudBlazor.Color.Error),
                new("AGO", "14", "Preparación de evaluación externa", "Agenda de pares y verificación documental", "Pares", MudBlazor.Color.Primary),
                new("OCT", "16", "Seguimiento al plan de mejoramiento", "Control de acciones e indicadores a mitad de vigencia", "Mejoramiento", MudBlazor.Color.Success),
                new("DIC", "04", "Balance anual de acreditación", "Consolidación de resultados y alertas de vigencia", "Cierre", MudBlazor.Color.Success)
            ]),
        DashboardViewType.Autoevaluacion => new(
            "Calendario de Autoevaluación y Autorregulación",
            "Periodos de las cuatro etapas del ciclo institucional de mejoramiento.",
            "Autoevaluación",
            MudBlazor.Color.Warning,
            [
                new("FEB", "09", "Etapa 1 · Alistamiento", "Conformación de equipos y definición de fuentes", "Etapa 1", MudBlazor.Color.Primary),
                new("MAR", "30", "Etapa 2 · Autoevaluación", "Inicio de recolección, análisis y valoración", "Etapa 2", MudBlazor.Color.Warning),
                new("JUN", "19", "Corte de evidencias 2026-1", "Validación de instrumentos y participación", "Evidencias", MudBlazor.Color.Error),
                new("AGO", "10", "Etapa 3 · Autorregulación", "Formulación y priorización del plan de mejoramiento", "Etapa 3", MudBlazor.Color.Primary),
                new("OCT", "23", "Seguimiento de acciones", "Control de metas, responsables y soportes", "Seguimiento", MudBlazor.Color.Success),
                new("NOV", "30", "Etapa 4 · Cierre del ciclo", "Evaluación de resultados y programación del nuevo periodo", "Etapa 4", MudBlazor.Color.Success)
            ]),
        _ => new(
            "Calendario de Registro Calificado",
            "Entregas del documento maestro, revisión, cargue y seguimiento ante el MEN.",
            "Registro Calificado",
            MudBlazor.Color.Primary,
            [
                new("ENE", "26", "Inicio de monitoreo documental", "Programas con renovación activa · Monitoreo 1", "Documento maestro", MudBlazor.Color.Primary),
                new("FEB", "27", "Primera entrega completa", "Entrega de versión consolidada por las decanaturas", "Entrega", MudBlazor.Color.Success),
                new("MAR", "16", "Primera revisión GGPA", "Validación técnica y devolución de observaciones", "Revisión", MudBlazor.Color.Warning),
                new("JUN", "30", "Cierre de cargue en SACES", "Validación de anexos y cierre del expediente digital", "SACES", MudBlazor.Color.Error),
                new("SEP", "18", "Seguimiento de proceso MEN", "Control de requerimientos y subsanaciones", "MEN", MudBlazor.Color.Primary),
                new("NOV", "27", "Cierre anual de expedientes", "Balance de radicaciones y actualización de vigencias", "Cierre", MudBlazor.Color.Success)
            ])
    };

    public IReadOnlyList<ExpirationAlertGroupDto> GetExpirationAlerts() =>
    [
        new("Error", "Crítico", 7, "Vencimiento menor a 180 días",
        [
            new("Administración Pública", "Valle del Cauca", "15 mar 2028", 117),
            new("Especialización en Finanzas Públicas", "Caldas", "09 feb 2028", 82),
            new("Administración Pública Territorial", "Chocó", "13 abr 2028", 146)
        ]),
        new("Warning", "Preventivo", 11, "Vencimiento entre 181 y 365 días",
        [
            new("Maestría en Administración Pública", "Sede Principal", "12 oct 2028", 328),
            new("Especialización en Finanzas Públicas", "Meta", "02 sep 2028", 288),
            new("Administración Pública Territorial", "Antioquia", "30 may 2028", 193)
        ]),
        new("Success", "En tiempo", 24, "Vigencia superior a 365 días",
        [
            new("Especialización en Gestión Pública", "Sede Principal", "24 jun 2029", 584),
            new("Administración Pública Territorial", "Norte de Santander y Arauca", "08 ago 2029", 629),
            new("Especialización en Proyectos de Desarrollo", "Santander", "10 abr 2030", 874)
        ])
    ];
}