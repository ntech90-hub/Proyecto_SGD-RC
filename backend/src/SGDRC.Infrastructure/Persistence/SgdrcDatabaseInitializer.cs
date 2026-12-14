using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SGDRC.Domain.Entities;
using SGDRC.Domain.Enums;
using SGDRC.Infrastructure.Auditing;

namespace SGDRC.Infrastructure.Persistence;
/// <summary>
/// Representa la entidad o concepto de SgdrcDatabaseInitializer utilizado por la aplicación.
/// </summary>
public static class SgdrcDatabaseInitializer
{
    /// <summary>
    /// Ejecuta la operación asociada con EnsureInitializedAndSeededAsync.
    /// </summary>
    public static async Task EnsureInitializedAndSeededAsync(
        IServiceProvider serviceProvider,
        CancellationToken cancellationToken = default)
    {
        using var scope = serviceProvider.CreateScope();
        var options = scope.ServiceProvider.GetRequiredService<IOptions<DatabaseOptions>>().Value;
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("SgdrcDatabaseInitializer");

        if (!options.AutoCreateAndSeed)
            return;

        var db = scope.ServiceProvider.GetRequiredService<SgdrcDbContext>();

        try
        {
            if (db.Database.IsSqlite())
                await db.Database.MigrateAsync(cancellationToken);
            else
                await db.Database.EnsureCreatedAsync(cancellationToken);

            if (await db.TerritorialSet.AnyAsync(cancellationToken))
                return;

            await SeedBaselineDataAsync(db, cancellationToken);
            logger.LogInformation("Base de datos SGDRC ({Provider}) inicializada y sembrada correctamente.", options.Provider);
        }
        catch (Exception ex)
        {
            logger.LogWarning(
                ex,
                "No se pudo inicializar/sembrar automáticamente el motor {Provider}. La API permanecerá activa (Swagger disponible) a la espera de conectividad.",
                options.Provider);
        }
    }

    private static async Task SeedBaselineDataAsync(SgdrcDbContext db, CancellationToken ct)
    {
        var territorials = new Territorial[]
        {
            new() { Id = 1, Code = "01", ManualDependency = "12_100", Name = "Sede Principal", HeadquartersCity = "Bogotá D.C.", DepartmentNames = ["BOGOTÁ, D.C."], HexColor = "#146499", IsCentral = true },
            new() { Id = 2, Code = "02", ManualDependency = "12_100_1", Name = "Antioquia", HeadquartersCity = "Medellín", DepartmentNames = ["ANTIOQUIA"], HexColor = "#40A2D9" },
            new() { Id = 3, Code = "03", ManualDependency = "12_100_2", Name = "Atlántico, Cesar, Magdalena y La Guajira", HeadquartersCity = "Barranquilla", DepartmentNames = ["ATLÁNTICO", "CESAR", "MAGDALENA", "LA GUAJIRA"], HexColor = "#2373B1" },
            new() { Id = 4, Code = "04", ManualDependency = "12_100_3", Name = "Bolívar, Córdoba, Sucre y San Andrés", HeadquartersCity = "Cartagena", DepartmentNames = ["BOLÍVAR", "CÓRDOBA", "SUCRE", "SAN ANDRÉS"], HexColor = "#34A66A" },
            new() { Id = 5, Code = "05", ManualDependency = "12_100_4", Name = "Boyacá y Casanare", HeadquartersCity = "Tunja", DepartmentNames = ["BOYACÁ", "CASANARE"], HexColor = "#5CA7C5" },
            new() { Id = 6, Code = "06", ManualDependency = "12_100_5", Name = "Caldas", HeadquartersCity = "Manizales", DepartmentNames = ["CALDAS"], HexColor = "#9D1C5E" },
            new() { Id = 7, Code = "07", ManualDependency = "12_100_6", Name = "Cauca", HeadquartersCity = "Popayán", DepartmentNames = ["CAUCA"], HexColor = "#672880" },
            new() { Id = 8, Code = "08", ManualDependency = "12_100_7", Name = "Chocó", HeadquartersCity = "Quibdó", DepartmentNames = ["CHOCÓ"], HexColor = "#DD5050" },
            new() { Id = 9, Code = "09", ManualDependency = "12_100_8", Name = "Cundinamarca", HeadquartersCity = "Fusagasugá", DepartmentNames = ["CUNDINAMARCA"], HexColor = "#95A6C4" },
            new() { Id = 10, Code = "10", ManualDependency = "12_100_9", Name = "Huila, Caquetá y Putumayo", HeadquartersCity = "Neiva", DepartmentNames = ["HUILA", "CAQUETÁ", "PUTUMAYO"], HexColor = "#6C8E2E" },
            new() { Id = 11, Code = "11", ManualDependency = "12_100_10", Name = "Meta, Guainía, Vaupés, Vichada y Amazonas", HeadquartersCity = "Villavicencio", DepartmentNames = ["META", "GUAINÍA", "VAUPÉS", "VICHADA", "AMAZONAS"], HexColor = "#8DBA24" },
            new() { Id = 12, Code = "12", ManualDependency = "12_100_11", Name = "Nariño y Alto Putumayo", HeadquartersCity = "Pasto", DepartmentNames = ["NARIÑO"], HexColor = "#058D9E" },
            new() { Id = 13, Code = "13", ManualDependency = "12_100_12", Name = "Norte de Santander y Arauca", HeadquartersCity = "Cúcuta", DepartmentNames = ["NORTE DE SANTANDER", "ARAUCA"], HexColor = "#E9B40F" },
            new() { Id = 14, Code = "14", ManualDependency = "12_100_13", Name = "Quindío y Risaralda", HeadquartersCity = "Pereira", DepartmentNames = ["QUINDÍO", "RISARALDA"], HexColor = "#41A439" },
            new() { Id = 15, Code = "15", ManualDependency = "12_100_14", Name = "Santander", HeadquartersCity = "Bucaramanga", DepartmentNames = ["SANTANDER"], HexColor = "#EB8B09" },
            new() { Id = 16, Code = "16", ManualDependency = "12_100_15", Name = "Tolima", HeadquartersCity = "Ibagué", DepartmentNames = ["TOLIMA"], HexColor = "#C4B49A" },
            new() { Id = 17, Code = "17", ManualDependency = "12_100_16", Name = "Valle del Cauca", HeadquartersCity = "Cali", DepartmentNames = ["VALLE DEL CAUCA"], HexColor = "#235780" }
        };
        db.TerritorialSet.AddRange(territorials);

        db.RoleSet.AddRange(
            new Role { Id = 1, Code = "ADMIN_DOCUMENTAL", Name = "Administrador Documental", Scope = "Nacional", Permissions = """{"programs":true,"approve":true,"trd":true,"fuid":true,"documents":"CRUD + Cierre"}""" },
            new Role { Id = 2, Code = "COORDINADOR_TERRITORIAL", Name = "Coordinador Territorial", Scope = "Territorial", Permissions = """{"programs":true,"approve":true,"trd":false,"fuid":false,"documents":"Cargar / Revisar"}""" },
            new Role { Id = 3, Code = "LIDER_ENTORNOS_VIRTUALES", Name = "Líder Entornos Virtuales", Scope = "Nacional", Permissions = """{"programs":true,"approve":true,"trd":false,"fuid":false,"documents":"Aval técnico"}""" },
            new Role { Id = 4, Code = "DOCENTE_CONTRATISTA", Name = "Docente / Contratista", Scope = "Asignado", Permissions = """{"programs":false,"approve":false,"upload":true,"trd":false,"fuid":false,"documents":"Borradores v0.x"}""" },
            new Role { Id = 5, Code = "ADMIN_TI", Name = "Administrador TI", Scope = "Tecnico", Permissions = """{"programs":false,"approve":false,"audit":true,"trd":true,"fuid":false,"documents":"Solo lectura"}""" }
        );

        var adminId = Guid.Parse("11111111-1111-1111-1111-111111111101");
        var docenteId = Guid.Parse("11111111-1111-1111-1111-111111111102");
        var coordId = Guid.Parse("11111111-1111-1111-1111-111111111103");
        var liderId = Guid.Parse("11111111-1111-1111-1111-111111111104");
        var marioId = Guid.Parse("11111111-1111-1111-1111-111111111105");
        var vencidoId = Guid.Parse("11111111-1111-1111-1111-111111111106");

        db.UserSet.AddRange(
            new User { Id = adminId, ExternalAdId = "ad-esap-001", Username = "ricardo.grzon", FullName = "Ricardo Grzon Bello", Email = "ricardo.grzon@esap.edu.co", TerritorialId = 1, IsActive = true },
            new User { Id = docenteId, ExternalAdId = "ad-esap-002", Username = "laura.gomez", FullName = "Laura Gómez Rodríguez", Email = "laura.gomez@esap.edu.co", TerritorialId = 1, IsActive = true },
            new User { Id = coordId, ExternalAdId = "ad-esap-003", Username = "ana.martinez", FullName = "Ana Martínez López", Email = "ana.martinez@esap.edu.co", TerritorialId = 2, IsActive = true },
            new User { Id = liderId, ExternalAdId = "ad-esap-004", Username = "julian.mendez", FullName = "Julián Méndez Rincón", Email = "julian.mendez@esap.edu.co", TerritorialId = 1, IsActive = true },
            new User { Id = marioId, ExternalAdId = "ad-esap-005", Username = "mario.rodriguez", FullName = "Mario Rodríguez Peña", Email = "mario.rodriguez@esap.edu.co", TerritorialId = 2, IsActive = true },
            new User { Id = vencidoId, ExternalAdId = "ad-esap-006", Username = "andres.perez", FullName = "Andrés Pérez Silva", Email = "andres.perez@esap.edu.co", TerritorialId = 15, IsActive = true }
        );

        db.UserRoleSet.AddRange(
            new UserRole { UserId = adminId, RoleId = 1, TerritorialId = 1, AssignedAtUtc = DateTimeOffset.UtcNow },
            new UserRole { UserId = docenteId, RoleId = 4, TerritorialId = 1, AssignedAtUtc = DateTimeOffset.UtcNow },
            new UserRole { UserId = coordId, RoleId = 2, TerritorialId = 2, AssignedAtUtc = DateTimeOffset.UtcNow },
            new UserRole { UserId = liderId, RoleId = 3, TerritorialId = 1, AssignedAtUtc = DateTimeOffset.UtcNow },
            new UserRole { UserId = marioId, RoleId = 4, TerritorialId = 2, AssignedAtUtc = DateTimeOffset.UtcNow },
            new UserRole { UserId = vencidoId, RoleId = 4, TerritorialId = 15, AssignedAtUtc = DateTimeOffset.UtcNow }
        );

        db.ContractorAssignmentSet.AddRange(
            new ContractorAssignment
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222201"),
                UserId = docenteId,
                ContractNumber = "CPS-2026-0841",
                ObjectSummary = "Consolidación documental condiciones de calidad Maestría en Administración Pública",
                TerritorialId = 1,
                ProgramSnies = "19790",
                StartDate = new DateOnly(2026, 1, 15),
                EndDate = new DateOnly(2027, 12, 31),
                IsRevoked = false
            },
            new ContractorAssignment
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222202"),
                UserId = marioId,
                ContractNumber = "CPS-2026-0712",
                ObjectSummary = "Alistamiento documental Registro Calificado Administración Pública Territorial",
                TerritorialId = 2,
                ProgramSnies = "1697",
                StartDate = new DateOnly(2026, 2, 1),
                EndDate = new DateOnly(2027, 6, 30),
                IsRevoked = false
            },
            new ContractorAssignment
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222203"),
                UserId = vencidoId,
                ContractNumber = "CPS-2025-0419",
                ObjectSummary = "Revisión de medios educativos Especialización en Proyectos de Desarrollo",
                TerritorialId = 15,
                ProgramSnies = "15794",
                StartDate = new DateOnly(2025, 2, 1),
                EndDate = new DateOnly(2025, 11, 30),
                IsRevoked = false
            }
        );

        db.SeriesSet.Add(new Series
        {
            Id = 1,
            Code = "10",
            Name = "Registros Calificados de Programas Académicos",
            Description = "Serie institucional TRD ESAP (Manual EI-MA-001)",
            IsActive = true
        });

        db.SubseriesSet.AddRange(
            new Subseries { Id = 1, SeriesId = 1, Code = "10.01", Name = "Condiciones de programa", AllowedExtensions = ".pdf,.docx,.xlsx" },
            new Subseries { Id = 2, SeriesId = 1, Code = "10.02", Name = "Condiciones institucionales", AllowedExtensions = ".pdf,.docx,.xlsx" },
            new Subseries { Id = 3, SeriesId = 1, Code = "10.03", Name = "Trámites SACES", AllowedExtensions = ".pdf,.docx,.xlsx" },
            new Subseries { Id = 4, SeriesId = 1, Code = "10.04", Name = "Índices y cierre FUID", AllowedExtensions = ".pdf,.xlsx" },
            new Subseries { Id = 5, SeriesId = 1, Code = "10.05", Name = "Autoevaluación y Planes de Mejoramiento", AllowedExtensions = ".pdf,.docx,.xlsx" }
        );

        db.DocumentTypeSet.AddRange(
            new DocumentType { Id = 1, SubseriesId = 1, CodeAcronym = "01", Name = "Denominación y Documento Maestro", SacesProcedure = "Creación / Renovación", IsMandatory = true },
            new DocumentType { Id = 2, SubseriesId = 1, CodeAcronym = "02", Name = "Justificación del Programa", SacesProcedure = "Creación / Renovación", IsMandatory = true },
            new DocumentType { Id = 3, SubseriesId = 1, CodeAcronym = "03", Name = "Aspectos Curriculares", SacesProcedure = "Creación / Modificación", IsMandatory = true },
            new DocumentType { Id = 4, SubseriesId = 2, CodeAcronym = "02", Name = "Profesores y Vinculación", SacesProcedure = "Renovación", IsMandatory = true },
            new DocumentType { Id = 5, SubseriesId = 2, CodeAcronym = "03", Name = "Medios Educativos y LMS", SacesProcedure = "Renovación", IsMandatory = true },
            new DocumentType { Id = 6, SubseriesId = 3, CodeAcronym = "01", Name = "Radicado SACES MEN", SacesProcedure = "FV-PT-019", IsMandatory = true },
            new DocumentType { Id = 7, SubseriesId = 4, CodeAcronym = "02", Name = "Formato Único de Inventario Documental (FUID)", SacesProcedure = "Cierre FUID", IsMandatory = true },
            new DocumentType { Id = 8, SubseriesId = 5, CodeAcronym = "01", Name = "Informe de Autoevaluación", SacesProcedure = "Autoevaluación", IsMandatory = true }
        );

        db.QualityFactorSet.AddRange(
            new QualityFactor { Id = 1, Code = "F1", Name = "Denominación", WeightPct = 8 },
            new QualityFactor { Id = 2, Code = "F2", Name = "Justificación", WeightPct = 10 },
            new QualityFactor { Id = 3, Code = "F3", Name = "Aspectos curriculares", WeightPct = 15 },
            new QualityFactor { Id = 4, Code = "F4", Name = "Organización académica", WeightPct = 10 },
            new QualityFactor { Id = 5, Code = "F5", Name = "Investigación e innovación", WeightPct = 12 },
            new QualityFactor { Id = 6, Code = "F6", Name = "Relación con el sector externo", WeightPct = 8 },
            new QualityFactor { Id = 7, Code = "F7", Name = "Profesores", WeightPct = 15 },
            new QualityFactor { Id = 8, Code = "F8", Name = "Medios educativos", WeightPct = 12 },
            new QualityFactor { Id = 9, Code = "F9", Name = "Infraestructura", WeightPct = 10 }
        );

        var prog1Id = Guid.Parse("33333333-3333-3333-3333-333333333301");
        var prog2Id = Guid.Parse("33333333-3333-3333-3333-333333333302");
        var prog3Id = Guid.Parse("33333333-3333-3333-3333-333333333303");
        var prog4Id = Guid.Parse("33333333-3333-3333-3333-333333333304");
        var prog5Id = Guid.Parse("33333333-3333-3333-3333-333333333305");
        var prog6Id = Guid.Parse("33333333-3333-3333-3333-333333333306");

        db.AcademicProgramSet.AddRange(
            new AcademicProgram { Id = prog2Id, SniesCode = "51868", Name = "Administración Pública", EducationLevel = "Pregrado", Modality = "Presencial", TerritorialId = 1, RcResolution = "4549", RcExpirationDate = new DateOnly(2031, 3, 11), HighQualityStatus = "Sí · Vigente", ProgressPct = 96, Credits = 180, DurationSemesters = 10, TitleAwarded = "Administrador Público", City = "Bogotá", AdmissionPeriod = "Semestral", CreatedYear = "1965" },
            new AcademicProgram { Id = prog3Id, SniesCode = "1697", Name = "Administración Pública Territorial", EducationLevel = "Pregrado", Modality = "A distancia", TerritorialId = 2, RcResolution = "8902", RcExpirationDate = new DateOnly(2029, 5, 29), HighQualityStatus = "Sí · Desarrollar informe", ProgressPct = 82, Credits = 156, DurationSemesters = 10, TitleAwarded = "Administrador Público", City = "Medellín", AdmissionPeriod = "Semestral", CreatedYear = "1998" },
            new AcademicProgram { Id = prog4Id, SniesCode = "116204", Name = "Economía Pública", EducationLevel = "Pregrado", Modality = "Presencial", TerritorialId = 1, RcResolution = "17745", RcExpirationDate = new DateOnly(2030, 9, 18), HighQualityStatus = "Aún no acreditable", ProgressPct = 91, Credits = 150, DurationSemesters = 9, TitleAwarded = "Economista Público", City = "Bogotá", AdmissionPeriod = "Semestral", CreatedYear = "2023" },
            new AcademicProgram { Id = prog1Id, SniesCode = "19790", Name = "Maestría en Administración Pública", EducationLevel = "Maestría", Modality = "Presencial", TerritorialId = 1, RcResolution = "23123", RcExpirationDate = new DateOnly(2030, 5, 29), HighQualityStatus = "No acreditado", ProgressPct = 90, Credits = 57, DurationSemesters = 4, TitleAwarded = "Magíster en Administración Pública", City = "Bogotá", AdmissionPeriod = "Anual", CreatedYear = "2002" },
            new AcademicProgram { Id = prog5Id, SniesCode = "19771", Name = "Especialización en Gestión Pública", EducationLevel = "Especialización", Modality = "A distancia", TerritorialId = 16, RcResolution = "11425", RcExpirationDate = new DateOnly(2029, 7, 2), HighQualityStatus = "No aplica", ProgressPct = 79, Credits = 24, DurationSemesters = 2, TitleAwarded = "Especialista en Gestión Pública", City = "Ibagué", AdmissionPeriod = "Semestral", CreatedYear = "1998" },
            new AcademicProgram { Id = prog6Id, SniesCode = "15794", Name = "Especialización en Proyectos de Desarrollo", EducationLevel = "Especialización", Modality = "A distancia", TerritorialId = 15, RcResolution = "17588", RcExpirationDate = new DateOnly(2028, 9, 16), HighQualityStatus = "No aplica", ProgressPct = 64, Credits = 24, DurationSemesters = 2, TitleAwarded = "Especialista en Proyectos de Desarrollo", City = "Bucaramanga", AdmissionPeriod = "Semestral", CreatedYear = "1998" }
        );

        var exp1Id = Guid.Parse("44444444-4444-4444-4444-444444444401");
        var exp2Id = Guid.Parse("44444444-4444-4444-4444-444444444402");
        var exp3Id = Guid.Parse("44444444-4444-4444-4444-444444444403");

        db.ExpedienteSet.AddRange(
            new Expediente
            {
                Id = exp1Id,
                Code = "EXP-19790-2026",
                ProgramId = prog1Id,
                TerritorialId = 1,
                SeriesId = 1,
                ProcessType = "RENOVACIÓN",
                Status = ExpedienteStatus.EnRevision,
                CurrentStage = 3,
                RelativeFolderPath = "01/19790/EXP-19790-2026",
                CreatedByUserId = adminId,
                CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-12)
            },
            new Expediente
            {
                Id = exp2Id,
                Code = "EXP-1697-2026",
                ProgramId = prog3Id,
                TerritorialId = 2,
                SeriesId = 1,
                ProcessType = "NUEVO",
                Status = ExpedienteStatus.EnElaboracion,
                CurrentStage = 2,
                RelativeFolderPath = "02/1697/EXP-1697-2026",
                CreatedByUserId = coordId,
                CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-8)
            },
            new Expediente
            {
                Id = exp3Id,
                Code = "EXP-19771-2026",
                ProgramId = prog5Id,
                TerritorialId = 16,
                SeriesId = 1,
                ProcessType = "RENOVACIÓN",
                Status = ExpedienteStatus.PorRadicar,
                CurrentStage = 4,
                SacesRadicado = "SACES-2026-009412",
                RelativeFolderPath = "16/19771/EXP-19771-2026",
                CreatedByUserId = adminId,
                CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-20)
            }
        );

        var doc1Id = Guid.Parse("55555555-5555-5555-5555-555555555501");
        var doc1 = new DocumentRecord
        {
            Id = doc1Id,
            ExpedienteId = exp1Id,
            SubseriesId = 1,
            DocumentTypeId = 1,
            FactorId = 1,
            FolioNumber = 1,
            OfficialFilename = "01_19790_10_1001_01_2026_v0.4.pdf",
            OriginalFilename = "Documento_Maestro_MAP.pdf",
            Title = "Documento maestro del programa",
            CreatedByUserId = docenteId,
            CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-5)
        };
        doc1.SetInitialVersion(0, 4, DocumentStatus.EnRevision);

        var doc2Id = Guid.Parse("55555555-5555-5555-5555-555555555502");
        var doc2 = new DocumentRecord
        {
            Id = doc2Id,
            ExpedienteId = exp1Id,
            SubseriesId = 1,
            DocumentTypeId = 2,
            FactorId = 2,
            FolioNumber = 2,
            OfficialFilename = "01_19790_10_1001_02_2026_v1.0.pdf",
            OriginalFilename = "Justificacion_MAP.pdf",
            Title = "Justificación del programa y pertinencia regional",
            CreatedByUserId = docenteId,
            CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-4)
        };
        doc2.SetInitialVersion(1, 0, DocumentStatus.Aprobado);

        var doc3Id = Guid.Parse("55555555-5555-5555-5555-555555555503");
        var doc3 = new DocumentRecord
        {
            Id = doc3Id,
            ExpedienteId = exp3Id,
            SubseriesId = 2,
            DocumentTypeId = 4,
            FactorId = 7,
            FolioNumber = 1,
            OfficialFilename = "16_19771_10_1002_02_2026_v1.0.pdf",
            OriginalFilename = "Vinculacion_Profesores_Tolima.pdf",
            Title = "Profesores y vinculación docente territorial",
            CreatedByUserId = adminId,
            CreatedAtUtc = DateTimeOffset.UtcNow.AddDays(-3)
        };
        doc3.SetInitialVersion(1, 0, DocumentStatus.Aprobado);

        db.DocumentRecordSet.AddRange(doc1, doc2, doc3);

        db.DocumentVersionSet.AddRange(
            new DocumentVersion
            {
                Id = Guid.Parse("66666666-6666-6666-6666-666666666601"),
                DocumentRecordId = doc1Id,
                MajorVersion = 0,
                MinorVersion = 4,
                VersionTag = "v0.4",
                RelativeUncPath = "01/19790/EXP-19790-2026/01_19790_10_1001_01_2026_v0.4.pdf",
                FileExtension = ".pdf",
                MimeType = "application/pdf",
                FileSizeBytes = 4_250_000,
                Sha256Hash = "3a1f7c8a12d4e890ab45c7d10e9a23f458c091ab3d4f6e20a18c349b11770011",
                IsPdfaCompliant = true,
                ReviewObservation = "Actualización de malla curricular y bibliografía.",
                UploadedByUserId = docenteId,
                UploadedAtUtc = DateTimeOffset.UtcNow.AddDays(-2)
            },
            new DocumentVersion
            {
                Id = Guid.Parse("66666666-6666-6666-6666-666666666602"),
                DocumentRecordId = doc2Id,
                MajorVersion = 1,
                MinorVersion = 0,
                VersionTag = "v1.0",
                RelativeUncPath = "01/19790/EXP-19790-2026/01_19790_10_1001_02_2026_v1.0.pdf",
                FileExtension = ".pdf",
                MimeType = "application/pdf",
                FileSizeBytes = 2_890_000,
                Sha256Hash = "9f8e1a24b7c0d3912854fa670bc9e214d81234a09f7e1c2b3a4d5e6f708192a3",
                IsPdfaCompliant = true,
                ReviewObservation = "Aval definitivo emitido por Administración Documental.",
                UploadedByUserId = adminId,
                UploadedAtUtc = DateTimeOffset.UtcNow.AddDays(-1)
            },
            new DocumentVersion
            {
                Id = Guid.Parse("66666666-6666-6666-6666-666666666603"),
                DocumentRecordId = doc3Id,
                MajorVersion = 1,
                MinorVersion = 0,
                VersionTag = "v1.0",
                RelativeUncPath = "16/19771/EXP-19771-2026/16_19771_10_1002_02_2026_v1.0.pdf",
                FileExtension = ".pdf",
                MimeType = "application/pdf",
                FileSizeBytes = 1_940_000,
                Sha256Hash = "71c3a50e98b2d4f10c92837465ab1029384756fedcba0192837465abcdef1234",
                IsPdfaCompliant = true,
                UploadedByUserId = adminId,
                UploadedAtUtc = DateTimeOffset.UtcNow.AddDays(-1)
            }
        );

        db.DocumentCommentSet.Add(new DocumentComment
        {
            Id = Guid.Parse("77777777-7777-7777-7777-777777777701"),
            DocumentRecordId = doc1Id,
            AuthorUserId = adminId,
            AuthorRoleName = "Administrador Documental",
            CommentType = CommentType.Observacion,
            Body = "Verificar concordancia entre créditos del plan de estudios y resolución MEN vigente.",
            CreatedAtUtc = DateTimeOffset.UtcNow.AddHours(-6)
        });

        db.LegacyMigrationItemSet.AddRange(
            new LegacyMigrationItem
            {
                Id = "LEG-001",
                Filename = "Documento_Maestro_MAP_2023_Final_V2_OK.pdf",
                SourcePath = "/Archivo_Heredado/2023/Maestrias/Bogota",
                SizeLabel = "14,2 MB",
                DefaultExpedienteCode = "EXP-19790-2026",
                DefaultSubseriesCode = "10.01 · 01 Denominación"
            },
            new LegacyMigrationItem
            {
                Id = "LEG-002",
                Filename = "Anexo_Profesores_Antioquia_2024.xlsx",
                SourcePath = "/SharePoint_Antiguo/Territorial_Antioquia",
                SizeLabel = "2,8 MB",
                DefaultExpedienteCode = "EXP-1697-2026",
                DefaultSubseriesCode = "10.02 · 02 Profesores"
            },
            new LegacyMigrationItem
            {
                Id = "LEG-003",
                Filename = "Autoevaluacion_APT_2025_SinFirmar.docx",
                SourcePath = "/Carpetas_Locales/Tolima/Autoevaluacion",
                SizeLabel = "6,1 MB",
                DefaultExpedienteCode = "EXP-19771-2026",
                DefaultSubseriesCode = "10.05 · 01 Informe de autoevaluación"
            }
        );

        var genesisId = Guid.Parse("99999999-9999-9999-9999-999999999901");
        var genesisTime = DateTimeOffset.UtcNow;
        var zeroHash = new string('0', 64);
        var entryHash = AuditHashChainService.ComputeEntryHash(
            genesisId,
            genesisTime,
            "svc_sgdrc_app",
            "GENESIS_INICIALIZACION",
            "SGDRC-ESAP",
            null,
            zeroHash);

        db.AuditLogEntrySet.Add(new AuditLogEntry
        {
            EventId = genesisId,
            TimestampUtc = genesisTime,
            ActorUserId = adminId,
            ActorUsername = "svc_sgdrc_app",
            ActorRole = "Sistema SGDRC",
            TerritorialCode = "01",
            ActionCode = "GENESIS_INICIALIZACION",
            TargetEntity = "System",
            TargetId = "SGDRC-ESAP",
            DetailSummary = "Inicialización automática de cadena criptográfica SHA-256 Append-Only.",
            IpAddress = "127.0.0.1",
            PreviousEntryHash = zeroHash,
            EntryHash = entryHash
        });

        await db.SaveChangesAsync(ct);
    }
}
