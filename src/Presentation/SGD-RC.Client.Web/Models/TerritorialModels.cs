namespace SGD_RC.Client.Web.Models;

public record ProcesoTerritorialItem(string Id, string Nombre, string Tipo);

public record ResponsableItem(
    string Nombre,
    string Rol,
    string RolBg,
    string RolColor,
    string Correo,
    string Iniciales
);

public record TerritorialEsapInfo(
    string Id,
    string Name,
    string Subtitulo,
    string Color,
    double[] Coordinates,
    int Completitud,
    int Cases,
    int Alertas,
    string BannerImageUrl,
    List<ProcesoTerritorialItem> Procesos,
    List<ResponsableItem> Equipo
);

public static class EsapTerritorialCatalog
{
    public static readonly Dictionary<string, string> DepartmentTerritory = new(StringComparer.OrdinalIgnoreCase)
    {
        ["BOGOTA, D.C."] = "central",
        ["CUNDINAMARCA"] = "central",
        ["ANTIOQUIA"] = "antioquia",
        ["CHOCO"] = "antioquia",
        ["ATLANTICO"] = "atlantico",
        ["CESAR"] = "atlantico",
        ["MAGDALENA"] = "atlantico",
        ["LA GUAJIRA"] = "atlantico",
        ["BOLIVAR"] = "bolivar",
        ["CORDOBA"] = "bolivar",
        ["SUCRE"] = "bolivar",
        ["ARCHIPIELAGO DE SAN ANDRES, PROVIDENCIA Y SANTA CATALINA"] = "bolivar",
        ["BOYACA"] = "boyaca",
        ["CASANARE"] = "boyaca",
        ["CALDAS"] = "caldas",
        ["CAUCA"] = "cauca",
        ["HUILA"] = "huila",
        ["CAQUETA"] = "huila",
        ["PUTUMAYO"] = "huila",
        ["META"] = "meta",
        ["GUAINIA"] = "meta",
        ["VAUPES"] = "meta",
        ["VICHADA"] = "meta",
        ["AMAZONAS"] = "meta",
        ["GUAVIARE"] = "meta",
        ["NARINO"] = "narino",
        ["NARIÑO"] = "narino",
        ["NORTE DE SANTANDER"] = "norte_santander",
        ["ARAUCA"] = "norte_santander",
        ["QUINDIO"] = "quindio",
        ["RISARALDA"] = "risaralda",
        ["SANTANDER"] = "santander",
        ["TOLIMA"] = "tolima",
        ["VALLE DEL CAUCA"] = "valle"
    };

    public static readonly List<TerritorialEsapInfo> Territories =
    [
        new("central", "Sede Central", "Bogotá D.C.", "#1B4F8A", [4.65, -74.08], 91, 8, 1,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p1", "Renovación Maestría en Administración Pública", "Renovación"),
                new("p2", "Registro Nuevo Especialización en Gobierno Digital", "Nuevo")
            ],
            DefaultTeam()),

        new("antioquia", "Antioquia", "Medellín · Chocó", "#2B7A78", [6.25, -75.56], 78, 5, 1,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p3", "Renovación Administración Pública Territorial", "Renovación"),
                new("p4", "Modificación Especialización en Gestión Pública", "Modificación")
            ],
            DefaultTeam()),

        new("atlantico", "Atlántico, Cesar, Magdalena y La Guajira", "Caribe Norte", "#0D6EFD", [10.45, -74.25], 72, 5, 1,
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
            [
                new("p5", "Renovación APT Caribe Norte", "Renovación"),
                new("p6", "Registro Nuevo Especialización en Derechos Humanos", "Nuevo")
            ],
            DefaultTeam()),

        new("bolivar", "Bolívar, Córdoba, Sucre y San Andrés", "Caribe Sur e Insular", "#0EA5E9", [9.25, -75.40], 74, 4, 0,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p7", "Renovación Administración Pública Territorial", "Renovación")
            ],
            DefaultTeam()),

        new("boyaca", "Boyacá y Casanare", "Tunja · Yopal", "#22C55E", [5.53, -72.90], 81, 3, 0,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p8", "Renovación Especialización en Proyectos de Desarrollo", "Renovación")
            ],
            DefaultTeam()),

        new("caldas", "Caldas", "Manizales", "#8B5CF6", [5.07, -75.51], 86, 2, 0,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p9", "Renovación APT Caldas", "Renovación")
            ],
            DefaultTeam()),

        new("cauca", "Cauca", "Popayán", "#EC4899", [2.44, -76.61], 69, 3, 1,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p10", "Modificación APT Cauca", "Modificación")
            ],
            DefaultTeam()),

        new("huila", "Huila, Caquetá y Putumayo", "Neiva · Surcolombiana", "#94A3B8", [2.93, -75.28], 75, 4, 1,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p11", "Renovación Especialización en Gestión Pública", "Renovación")
            ],
            DefaultTeam()),

        new("meta", "Meta, Guainía, Vaupés, Vichada y Amazonas", "Orinoquía y Amazonía", "#84CC16", [3.15, -71.50], 56, 4, 2,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p12", "Renovación APT Villavicencio", "Renovación"),
                new("p13", "Registro Nuevo Enfoque Territorial Amazónico", "Nuevo")
            ],
            DefaultTeam()),

        new("narino", "Nariño y Alto Putumayo", "Pasto", "#14B8A6", [1.21, -77.28], 79, 3, 0,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p14", "Renovación APT Nariño", "Renovación")
            ],
            DefaultTeam()),

        new("norte_santander", "Norte de Santander y Arauca", "Cúcuta · Arauca", "#F59E0B", [7.89, -72.50], 71, 3, 1,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p15", "Renovación APT Cúcuta", "Renovación")
            ],
            DefaultTeam()),

        new("quindio", "Quindío y Risaralda", "Eje Cafetero", "#F97316", [4.65, -75.68], 83, 3, 0,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p16", "Renovación Especialización en Finanzas Públicas", "Renovación")
            ],
            DefaultTeam()),

        new("santander", "Santander", "Bucaramanga", "#EAB308", [7.12, -73.12], 69, 4, 1,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p17", "Modificación Especialización en Proyectos de Desarrollo", "Modificación")
            ],
            DefaultTeam()),

        new("tolima", "Tolima", "Ibagué", "#B09A7B", [4.44, -75.23], 84, 4, 1,
            "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80",
            [
                new("p18", "Renovación Especialización en Gestión Pública", "Renovación"),
                new("p19", "Renovación APT Territorial Tolima", "Renovación")
            ],
            DefaultTeam()),

        new("valle", "Valle del Cauca", "Cali", "#1E3A8A", [3.45, -76.53], 76, 4, 1,
            "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80",
            [
                new("p20", "Renovación Administración Pública Cali", "Renovación")
            ],
            DefaultTeam())
    ];

    private static List<ResponsableItem> DefaultTeam() =>
    [
        new("Laura Gómez Rodríguez", "DOCENTE", "#EFF6FF", "#1D4ED8", "laura.gomez@esap.edu.co", "LG"),
        new("Mario Rodríguez Peña", "CONTRATISTA", "#FFFBEB", "#B45309", "mario.rodriguez@esap.edu.co", "MR"),
        new("Ana Martínez López", "COORDINADORA", "#ECFDF5", "#047857", "ana.martinez@esap.edu.co", "AM"),
        new("Felipe Torres Vargas", "DIRECTOR", "#EFF6FF", "#1E40AF", "felipe.torres@esap.edu.co", "FT")
    ];
}