using System.Net;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Domain.Enums;

namespace SGDRC.Infrastructure.Persistence;
/// <summary>
/// Representa la entidad o concepto de SgdrcDbContext utilizado por la aplicación.
/// </summary>
public sealed class SgdrcDbContext(DbContextOptions<SgdrcDbContext> options)
    : DbContext(options), ISgdrcDbContext
{
    private bool IsNpgsql =>
        Database.ProviderName?.Contains("Npgsql", StringComparison.OrdinalIgnoreCase) == true;

    private bool IsSqlServer =>
        Database.ProviderName?.Contains("SqlServer", StringComparison.OrdinalIgnoreCase) == true;

    private bool IsSqlite =>
        Database.ProviderName?.Contains("Sqlite", StringComparison.OrdinalIgnoreCase) == true;

    private bool SupportsSchemas => IsNpgsql || IsSqlServer;

    /// <summary>
    /// Obtiene o establece el valor de TerritorialSet.
    /// </summary>
    public DbSet<Territorial> TerritorialSet => Set<Territorial>();
    /// <summary>
    /// Obtiene o establece el valor de RoleSet.
    /// </summary>
    public DbSet<Role> RoleSet => Set<Role>();
    /// <summary>
    /// Obtiene o establece el valor de UserSet.
    /// </summary>
    public DbSet<User> UserSet => Set<User>();
    /// <summary>
    /// Obtiene o establece el valor de UserRoleSet.
    /// </summary>
    public DbSet<UserRole> UserRoleSet => Set<UserRole>();
    /// <summary>
    /// Obtiene o establece el valor de ContractorAssignmentSet.
    /// </summary>
    public DbSet<ContractorAssignment> ContractorAssignmentSet => Set<ContractorAssignment>();
    /// <summary>
    /// Obtiene o establece el valor de SeriesSet.
    /// </summary>
    public DbSet<Series> SeriesSet => Set<Series>();
    /// <summary>
    /// Obtiene o establece el valor de SubseriesSet.
    /// </summary>
    public DbSet<Subseries> SubseriesSet => Set<Subseries>();
    /// <summary>
    /// Obtiene o establece el valor de DocumentTypeSet.
    /// </summary>
    public DbSet<DocumentType> DocumentTypeSet => Set<DocumentType>();
    /// <summary>
    /// Obtiene o establece el valor de QualityFactorSet.
    /// </summary>
    public DbSet<QualityFactor> QualityFactorSet => Set<QualityFactor>();
    /// <summary>
    /// Obtiene o establece el valor de AcademicProgramSet.
    /// </summary>
    public DbSet<AcademicProgram> AcademicProgramSet => Set<AcademicProgram>();
    /// <summary>
    /// Obtiene o establece el valor de ExpedienteSet.
    /// </summary>
    public DbSet<Expediente> ExpedienteSet => Set<Expediente>();
    /// <summary>
    /// Obtiene o establece el valor de DocumentRecordSet.
    /// </summary>
    public DbSet<DocumentRecord> DocumentRecordSet => Set<DocumentRecord>();
    /// <summary>
    /// Obtiene o establece el valor de DocumentVersionSet.
    /// </summary>
    public DbSet<DocumentVersion> DocumentVersionSet => Set<DocumentVersion>();
    /// <summary>
    /// Obtiene o establece el valor de DocumentCommentSet.
    /// </summary>
    public DbSet<DocumentComment> DocumentCommentSet => Set<DocumentComment>();
    /// <summary>
    /// Obtiene o establece el valor de AuditLogEntrySet.
    /// </summary>
    public DbSet<AuditLogEntry> AuditLogEntrySet => Set<AuditLogEntry>();
    /// <summary>
    /// Obtiene o establece el valor de LegacyMigrationItemSet.
    /// </summary>
    public DbSet<LegacyMigrationItem> LegacyMigrationItemSet => Set<LegacyMigrationItem>();

    /// <summary>
    /// Obtiene o establece el valor de Territorials.
    /// </summary>
    public IQueryable<Territorial> Territorials => TerritorialSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de Roles.
    /// </summary>
    public IQueryable<Role> Roles => RoleSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de Users.
    /// </summary>
    public IQueryable<User> Users => UserSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de ContractorAssignments.
    /// </summary>
    public IQueryable<ContractorAssignment> ContractorAssignments => ContractorAssignmentSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de Series.
    /// </summary>
    public IQueryable<Series> Series => SeriesSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de Subseries.
    /// </summary>
    public IQueryable<Subseries> Subseries => SubseriesSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de DocumentTypes.
    /// </summary>
    public IQueryable<DocumentType> DocumentTypes => DocumentTypeSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de QualityFactors.
    /// </summary>
    public IQueryable<QualityFactor> QualityFactors => QualityFactorSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de AcademicPrograms.
    /// </summary>
    public IQueryable<AcademicProgram> AcademicPrograms => AcademicProgramSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de Expedientes.
    /// </summary>
    public IQueryable<Expediente> Expedientes => ExpedienteSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de DocumentRecords.
    /// </summary>
    public IQueryable<DocumentRecord> DocumentRecords => DocumentRecordSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de DocumentVersions.
    /// </summary>
    public IQueryable<DocumentVersion> DocumentVersions => DocumentVersionSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de DocumentComments.
    /// </summary>
    public IQueryable<DocumentComment> DocumentComments => DocumentCommentSet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de AuditLogEntries.
    /// </summary>
    public IQueryable<AuditLogEntry> AuditLogEntries => AuditLogEntrySet.AsQueryable();
    /// <summary>
    /// Obtiene o establece el valor de LegacyMigrationItems.
    /// </summary>
    public IQueryable<LegacyMigrationItem> LegacyMigrationItems => LegacyMigrationItemSet.AsQueryable();

    void ISgdrcDbContext.Add<TEntity>(TEntity entity) => Set<TEntity>().Add(entity);
    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var tamperedAudit = ChangeTracker.Entries<AuditLogEntry>()
            .Any(e => e.State is EntityState.Modified or EntityState.Deleted);

        if (tamperedAudit)
            throw new InvalidOperationException("Operación rechazada: la bitácora de auditoría es estrictamente Append-Only.");

        return base.SaveChangesAsync(cancellationToken);
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        if (IsSqlite)
        {
            configurationBuilder
                .Properties<DateTimeOffset>()
                .HaveConversion<DateTimeOffsetToBinaryConverter>();
        }
    }

    private void MapTable<TEntity>(EntityTypeBuilder<TEntity> builder, string tableName, string schema)
        where TEntity : class
    {
        if (SupportsSchemas)
            builder.ToTable(tableName, schema);
        else
            builder.ToTable($"{schema}_{tableName}");
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var stringArrayConverter = new ValueConverter<string[], string>(
            v => string.Join('|', v),
            v => string.IsNullOrWhiteSpace(v)
                ? Array.Empty<string>()
                : v.Split('|', StringSplitOptions.RemoveEmptyEntries));

        var stringArrayComparer = new ValueComparer<string[]>(
            (a, b) => (a ?? Array.Empty<string>()).SequenceEqual(b ?? Array.Empty<string>()),
            v => v.Aggregate(0, (acc, s) => HashCode.Combine(acc, s.GetHashCode(StringComparison.Ordinal))),
            v => v.ToArray());

        modelBuilder.Entity<Territorial>(b =>
        {
            MapTable(b, "territorials", "sec");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(4);
            b.Property(x => x.ManualDependency).HasColumnName("manual_dependency").HasMaxLength(16);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(120);
            b.Property(x => x.HeadquartersCity).HasColumnName("headquarters_city").HasMaxLength(100);
            var deptProp = b.Property(x => x.DepartmentNames).HasColumnName("department_names");
            if (!IsNpgsql)
                deptProp.HasConversion(stringArrayConverter, stringArrayComparer);
            b.Property(x => x.HexColor).HasColumnName("hex_color").HasMaxLength(7);
            b.Property(x => x.IsCentral).HasColumnName("is_central");
            b.Property(x => x.IsActive).HasColumnName("is_active");
        });

        modelBuilder.Entity<Role>(b =>
        {
            MapTable(b, "roles", "sec");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(60);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(120);
            b.Property(x => x.Scope).HasColumnName("scope").HasMaxLength(32);
            var permProp = b.Property(x => x.Permissions).HasColumnName("permissions");
            if (IsNpgsql)
                permProp.HasColumnType("jsonb");
        });

        modelBuilder.Entity<User>(b =>
        {
            MapTable(b, "users", "sec");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ExternalAdId).HasColumnName("external_ad_id").HasMaxLength(120);
            b.Property(x => x.Username).HasColumnName("username").HasMaxLength(80);
            b.Property(x => x.FullName).HasColumnName("full_name").HasMaxLength(160);
            b.Property(x => x.Email).HasColumnName("email").HasMaxLength(180);
            b.Property(x => x.TerritorialId).HasColumnName("territorial_id");
            b.Property(x => x.IsActive).HasColumnName("is_active");
            b.Property(x => x.LastLoginUtc).HasColumnName("last_login_utc");
        });

        modelBuilder.Entity<UserRole>(b =>
        {
            MapTable(b, "user_roles", "sec");
            b.HasKey(x => new { x.UserId, x.RoleId });
            b.Property(x => x.UserId).HasColumnName("user_id");
            b.Property(x => x.RoleId).HasColumnName("role_id");
            b.Property(x => x.TerritorialId).HasColumnName("territorial_id");
            b.Property(x => x.AssignedAtUtc).HasColumnName("assigned_at_utc");
        });

        modelBuilder.Entity<ContractorAssignment>(b =>
        {
            MapTable(b, "contractor_assignments", "sec");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.UserId).HasColumnName("user_id");
            b.Property(x => x.ContractNumber).HasColumnName("contract_number").HasMaxLength(60);
            b.Property(x => x.ObjectSummary).HasColumnName("object_summary").HasMaxLength(300);
            b.Property(x => x.TerritorialId).HasColumnName("territorial_id");
            b.Property(x => x.ProgramSnies).HasColumnName("program_snies").HasMaxLength(20);
            b.Property(x => x.StartDate).HasColumnName("start_date");
            b.Property(x => x.EndDate).HasColumnName("end_date");
            b.Property(x => x.IsRevoked).HasColumnName("is_revoked");
        });

        modelBuilder.Entity<Series>(b =>
        {
            MapTable(b, "series", "trd");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(10);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(160);
            b.Property(x => x.Description).HasColumnName("description").HasMaxLength(500);
            b.Property(x => x.IsActive).HasColumnName("is_active");
        });

        modelBuilder.Entity<Subseries>(b =>
        {
            MapTable(b, "subseries", "trd");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.SeriesId).HasColumnName("series_id");
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(16);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(200);
            b.Property(x => x.RetentionGestion).HasColumnName("retention_gestion");
            b.Property(x => x.RetentionCentral).HasColumnName("retention_central");
            b.Property(x => x.FinalDisposition).HasColumnName("final_disposition").HasMaxLength(60);
            b.Property(x => x.AllowedExtensions).HasColumnName("allowed_extensions").HasMaxLength(80);
            b.Property(x => x.RequiresPdfaClose).HasColumnName("requires_pdfa_close");
            b.Property(x => x.IsActive).HasColumnName("is_active");
        });

        modelBuilder.Entity<DocumentType>(b =>
        {
            MapTable(b, "document_types", "trd");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.SubseriesId).HasColumnName("subseries_id");
            b.Property(x => x.CodeAcronym).HasColumnName("code_acronym").HasMaxLength(12);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(180);
            b.Property(x => x.SacesProcedure).HasColumnName("saces_procedure").HasMaxLength(80);
            b.Property(x => x.IsMandatory).HasColumnName("is_mandatory");
        });

        modelBuilder.Entity<QualityFactor>(b =>
        {
            MapTable(b, "quality_factors", "trd");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").ValueGeneratedNever();
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(8);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(160);
            b.Property(x => x.WeightPct).HasColumnName("weight_pct");
            b.Property(x => x.Description).HasColumnName("description").HasMaxLength(400);
        });

        modelBuilder.Entity<AcademicProgram>(b =>
        {
            MapTable(b, "academic_programs", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.SniesCode).HasColumnName("snies_code").HasMaxLength(20);
            b.Property(x => x.Name).HasColumnName("name").HasMaxLength(240);
            b.Property(x => x.EducationLevel).HasColumnName("education_level").HasMaxLength(60);
            b.Property(x => x.Modality).HasColumnName("modality").HasMaxLength(40);
            b.Property(x => x.TerritorialId).HasColumnName("territorial_id");
            b.Property(x => x.RcResolution).HasColumnName("rc_resolution").HasMaxLength(60);
            b.Property(x => x.RcExpirationDate).HasColumnName("rc_expiration_date");
            b.Property(x => x.HighQualityStatus).HasColumnName("high_quality_status").HasMaxLength(80);
            b.Property(x => x.ProgressPct).HasColumnName("progress_pct");
            b.Property(x => x.Credits).HasColumnName("credits");
            b.Property(x => x.DurationSemesters).HasColumnName("duration_semesters");
            b.Property(x => x.TitleAwarded).HasColumnName("title_awarded").HasMaxLength(220);
            b.Property(x => x.City).HasColumnName("city").HasMaxLength(100);
            b.Property(x => x.AdmissionPeriod).HasColumnName("admission_period").HasMaxLength(40);
            b.Property(x => x.CreatedYear).HasColumnName("created_year").HasMaxLength(10);
            b.Property(x => x.KnowledgeArea).HasColumnName("knowledge_area").HasMaxLength(200);
        });

        modelBuilder.Entity<Expediente>(b =>
        {
            MapTable(b, "expedientes", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.Code).HasColumnName("code").HasMaxLength(40);
            b.Property(x => x.ProgramId).HasColumnName("program_id");
            b.Property(x => x.TerritorialId).HasColumnName("territorial_id");
            b.Property(x => x.SeriesId).HasColumnName("series_id");
            b.Property(x => x.ProcessType).HasColumnName("process_type").HasMaxLength(40);
            b.Property(x => x.Status).HasColumnName("status").HasMaxLength(40).HasConversion(
                v => v.ToString(),
                s => Enum.Parse<ExpedienteStatus>(s));
            b.Property(x => x.CurrentStage).HasColumnName("current_stage");
            b.Property(x => x.SacesRadicado).HasColumnName("saces_radicado").HasMaxLength(60);
            b.Property(x => x.SacesRadicadoDate).HasColumnName("saces_radicado_date");
            b.Property(x => x.DueDate).HasColumnName("due_date");
            b.Property(x => x.ClosedAtUtc).HasColumnName("closed_at_utc");
            b.Property(x => x.ClosedByUserId).HasColumnName("closed_by_user_id");
            b.Property(x => x.RelativeFolderPath).HasColumnName("relative_folder_path").HasMaxLength(300);
            b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
        });

        modelBuilder.Entity<DocumentRecord>(b =>
        {
            MapTable(b, "document_records", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.ExpedienteId).HasColumnName("expediente_id");
            b.Property(x => x.SubseriesId).HasColumnName("subseries_id");
            b.Property(x => x.DocumentTypeId).HasColumnName("document_type_id");
            b.Property(x => x.FactorId).HasColumnName("factor_id");
            b.Property(x => x.FolioNumber).HasColumnName("folio_number");
            b.Property(x => x.OfficialFilename).HasColumnName("official_filename").HasMaxLength(255);
            b.Property(x => x.OriginalFilename).HasColumnName("original_filename").HasMaxLength(255);
            b.Property(x => x.Title).HasColumnName("title").HasMaxLength(240);
            b.Property(x => x.Status).HasColumnName("status").HasMaxLength(40).HasConversion(
                v => v.ToString(),
                s => Enum.Parse<DocumentStatus>(s));
            b.Property(x => x.CurrentMajorVersion).HasColumnName("current_major_version");
            b.Property(x => x.CurrentMinorVersion).HasColumnName("current_minor_version");
            var versionTagProp = b.Property(x => x.CurrentVersionTag).HasColumnName("current_version_tag").HasMaxLength(16);
            if (IsNpgsql)
                versionTagProp.HasComputedColumnSql("'v' || current_major_version::text || '.' || current_minor_version::text", stored: true);
            else
                versionTagProp.ValueGeneratedNever();
            b.Property(x => x.LockedByUserId).HasColumnName("locked_by_user_id");
            b.Property(x => x.LockExpiresAtUtc).HasColumnName("lock_expires_at_utc");
            b.Property(x => x.IsLegacyMigrated).HasColumnName("is_legacy_migrated");
            b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id");
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
            b.Property(x => x.UpdatedAtUtc).HasColumnName("updated_at_utc");
        });

        modelBuilder.Entity<DocumentVersion>(b =>
        {
            MapTable(b, "document_versions", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DocumentRecordId).HasColumnName("document_record_id");
            b.Property(x => x.MajorVersion).HasColumnName("major_version");
            b.Property(x => x.MinorVersion).HasColumnName("minor_version");
            var tagProp = b.Property(x => x.VersionTag).HasColumnName("version_tag").HasMaxLength(16);
            if (IsNpgsql)
                tagProp.HasComputedColumnSql("'v' || major_version::text || '.' || minor_version::text", stored: true);
            else
                tagProp.ValueGeneratedNever();
            b.Property(x => x.RelativeUncPath).HasColumnName("relative_unc_path").HasMaxLength(500);
            b.Property(x => x.FileExtension).HasColumnName("file_extension").HasMaxLength(16);
            b.Property(x => x.MimeType).HasColumnName("mime_type").HasMaxLength(120);
            b.Property(x => x.FileSizeBytes).HasColumnName("file_size_bytes");
            b.Property(x => x.Sha256Hash).HasColumnName("sha256_hash").IsFixedLength().HasMaxLength(64);
            b.Property(x => x.IsPdfaCompliant).HasColumnName("is_pdfa_compliant");
            b.Property(x => x.ReviewObservation).HasColumnName("review_observation");
            b.Property(x => x.UploadedByUserId).HasColumnName("uploaded_by_user_id");
            b.Property(x => x.UploadedAtUtc).HasColumnName("uploaded_at_utc");
        });

        modelBuilder.Entity<DocumentComment>(b =>
        {
            MapTable(b, "document_comments", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id");
            b.Property(x => x.DocumentRecordId).HasColumnName("document_record_id");
            b.Property(x => x.DocumentVersionId).HasColumnName("document_version_id");
            b.Property(x => x.AuthorUserId).HasColumnName("author_user_id");
            b.Property(x => x.AuthorRoleName).HasColumnName("author_role_name").HasMaxLength(120);
            b.Property(x => x.CommentType).HasColumnName("comment_type").HasMaxLength(40).HasConversion(
                v => v.ToString(),
                s => Enum.Parse<CommentType>(s));
            b.Property(x => x.Body).HasColumnName("body");
            b.Property(x => x.CreatedAtUtc).HasColumnName("created_at_utc");
        });

        modelBuilder.Entity<AuditLogEntry>(b =>
        {
            MapTable(b, "audit_log_entries", "aud");
            b.HasKey(x => x.SequenceId);
            b.Property(x => x.SequenceId).HasColumnName("sequence_id").ValueGeneratedOnAdd();
            b.Property(x => x.EventId).HasColumnName("event_id");
            b.Property(x => x.TimestampUtc).HasColumnName("timestamp_utc");
            b.Property(x => x.ActorUserId).HasColumnName("actor_user_id");
            b.Property(x => x.ActorUsername).HasColumnName("actor_username").HasMaxLength(80);
            b.Property(x => x.ActorRole).HasColumnName("actor_role").HasMaxLength(120);
            b.Property(x => x.TerritorialCode).HasColumnName("territorial_code").HasMaxLength(8);
            b.Property(x => x.ActionCode).HasColumnName("action_code").HasMaxLength(60);
            b.Property(x => x.TargetEntity).HasColumnName("target_entity").HasMaxLength(80);
            b.Property(x => x.TargetId).HasColumnName("target_id").HasMaxLength(255);
            b.Property(x => x.DetailSummary).HasColumnName("detail_summary");
            b.Property(x => x.FileSha256).HasColumnName("file_sha256").HasMaxLength(64);
            var ipProp = b.Property(x => x.IpAddress).HasColumnName("ip_address");
            if (IsNpgsql)
            {
                var ipConverter = new ValueConverter<string?, IPAddress?>(
                    v => ParseIpOrNull(v),
                    v => v == null ? null : v.ToString());
                ipProp.HasColumnType("inet").HasConversion(ipConverter);
            }
            else
            {
                ipProp.HasMaxLength(64);
            }
            b.Property(x => x.PreviousEntryHash).HasColumnName("previous_entry_hash").HasMaxLength(64);
            b.Property(x => x.EntryHash).HasColumnName("entry_hash").HasMaxLength(64);
        });

        modelBuilder.Entity<LegacyMigrationItem>(b =>
        {
            MapTable(b, "legacy_migration_items", "doc");
            b.HasKey(x => x.Id);
            b.Property(x => x.Id).HasColumnName("id").HasMaxLength(32);
            b.Property(x => x.Filename).HasColumnName("filename").HasMaxLength(255);
            b.Property(x => x.SourcePath).HasColumnName("source_path").HasMaxLength(300);
            b.Property(x => x.SizeLabel).HasColumnName("size_label").HasMaxLength(32);
            b.Property(x => x.DefaultExpedienteCode).HasColumnName("default_expediente_code").HasMaxLength(40);
            b.Property(x => x.DefaultSubseriesCode).HasColumnName("default_subseries_code").HasMaxLength(80);
            b.Property(x => x.IsMigrated).HasColumnName("is_migrated");
            b.Property(x => x.MigratedDocumentId).HasColumnName("migrated_document_id");
            b.Property(x => x.MigratedAtUtc).HasColumnName("migrated_at_utc");
        });
    }

    private static IPAddress? ParseIpOrNull(string? value) =>
        IPAddress.TryParse(value, out var parsed) ? parsed : null;
}
