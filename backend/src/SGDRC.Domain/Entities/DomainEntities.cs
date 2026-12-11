using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;
using SGDRC.Domain.Services;

namespace SGDRC.Domain.Entities;

public sealed class Territorial
{
    public short Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string ManualDependency { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string HeadquartersCity { get; set; } = string.Empty;
    public string[] DepartmentNames { get; set; } = [];
    public string HexColor { get; set; } = "#0F62AC";
    public bool IsCentral { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class Role
{
    public short Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Scope { get; set; } = string.Empty;
    public string Permissions { get; set; } = "{}";
}

public sealed class User
{
    public Guid Id { get; set; }
    public string ExternalAdId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public short? TerritorialId { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset? LastLoginUtc { get; set; }
    public List<UserRole> UserRoles { get; set; } = [];
}

public sealed class UserRole
{
    public Guid UserId { get; set; }
    public short RoleId { get; set; }
    public short? TerritorialId { get; set; }
    public DateTimeOffset AssignedAtUtc { get; set; }
    public Role Role { get; set; } = null!;
}

public sealed class ContractorAssignment
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string ContractNumber { get; set; } = string.Empty;
    public string ObjectSummary { get; set; } = string.Empty;
    public short TerritorialId { get; set; }
    public string? ProgramSnies { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool IsRevoked { get; set; }

    public bool IsCurrentlyValid(DateOnly todayUtc) =>
        !IsRevoked && todayUtc >= StartDate && todayUtc <= EndDate;
}

public sealed class Series
{
    public short Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public List<Subseries> Subseries { get; set; } = [];
}

public sealed class Subseries
{
    public short Id { get; set; }
    public short SeriesId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public short RetentionGestion { get; set; } = 5;
    public short RetentionCentral { get; set; } = 10;
    public string FinalDisposition { get; set; } = "Conservación Total";
    public string AllowedExtensions { get; set; } = ".pdf,.docx,.xlsx";
    public bool RequiresPdfaClose { get; set; } = true;
    public bool IsActive { get; set; } = true;
    public List<DocumentType> DocumentTypes { get; set; } = [];

    public bool IsExtensionAllowed(string extension)
    {
        var normalized = extension.StartsWith('.') ? extension.ToLowerInvariant() : $".{extension.ToLowerInvariant()}";
        return AllowedExtensions
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Any(e => string.Equals(e, normalized, StringComparison.OrdinalIgnoreCase));
    }
}

public sealed class DocumentType
{
    public short Id { get; set; }
    public short SubseriesId { get; set; }
    public string CodeAcronym { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? SacesProcedure { get; set; }
    public bool IsMandatory { get; set; }
}

public sealed class QualityFactor
{
    public short Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public short WeightPct { get; set; }
    public string? Description { get; set; }
}

public sealed class AcademicProgram
{
    public Guid Id { get; set; }
    public string SniesCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string EducationLevel { get; set; } = string.Empty;
    public string Modality { get; set; } = string.Empty;
    public short TerritorialId { get; set; }
    public string? RcResolution { get; set; }
    public DateOnly? RcExpirationDate { get; set; }
    public string HighQualityStatus { get; set; } = "Elegible CNA";
    public short ProgressPct { get; set; }
    public int Credits { get; set; } = 24;
    public int DurationSemesters { get; set; } = 2;
    public string TitleAwarded { get; set; } = string.Empty;
    public string City { get; set; } = "Bogotá";
    public string AdmissionPeriod { get; set; } = "Semestral";
    public string CreatedYear { get; set; } = "2026";
    public string KnowledgeArea { get; set; } = "Economía, administración, contaduría y afines";
}

public sealed class Expediente
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public Guid ProgramId { get; set; }
    public short TerritorialId { get; set; }
    public short SeriesId { get; set; }
    public string ProcessType { get; set; } = string.Empty;
    public ExpedienteStatus Status { get; set; } = ExpedienteStatus.EnElaboracion;
    public short CurrentStage { get; set; } = 1;
    public string? SacesRadicado { get; set; }
    public DateOnly? SacesRadicadoDate { get; set; }
    public DateOnly? DueDate { get; set; }
    public DateTimeOffset? ClosedAtUtc { get; set; }
    public Guid? ClosedByUserId { get; set; }
    public string RelativeFolderPath { get; set; } = string.Empty;
    public Guid CreatedByUserId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    public List<DocumentRecord> Documents { get; set; } = [];

    public void CloseWithFuid(Guid actorUserId)
    {
        var nonApproved = Documents.Count(d => d.Status != DocumentStatus.Aprobado && d.Status != DocumentStatus.Archivado);
        if (nonApproved > 0)
            throw new ExpedienteClosureBlockedException(nonApproved);

        foreach (var doc in Documents.Where(d => d.Status == DocumentStatus.Aprobado))
            doc.Archive();

        Status = ExpedienteStatus.CerradoFUID;
        CurrentStage = 5;
        ClosedAtUtc = DateTimeOffset.UtcNow;
        ClosedByUserId = actorUserId;
    }
}

public sealed class DocumentRecord
{
    public Guid Id { get; set; }
    public Guid ExpedienteId { get; set; }
    public short SubseriesId { get; set; }
    public short DocumentTypeId { get; set; }
    public short? FactorId { get; set; }
    public int FolioNumber { get; set; }
    public string OfficialFilename { get; set; } = string.Empty;
    public string OriginalFilename { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DocumentStatus Status { get; private set; } = DocumentStatus.EnElaboracion;
    public int CurrentMajorVersion { get; private set; } = 0;
    public int CurrentMinorVersion { get; private set; } = 1;
    public string CurrentVersionTag { get; private set; } = "v0.1";
    public Guid? LockedByUserId { get; private set; }
    public DateTimeOffset? LockExpiresAtUtc { get; private set; }
    public bool IsLegacyMigrated { get; set; }
    public Guid CreatedByUserId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAtUtc { get; private set; } = DateTimeOffset.UtcNow;
    public List<DocumentVersion> Versions { get; set; } = [];
    public List<DocumentComment> Comments { get; set; } = [];

    public void SetInitialVersion(int major, int minor, DocumentStatus status)
    {
        CurrentMajorVersion = major;
        CurrentMinorVersion = minor;
        CurrentVersionTag = $"v{major}.{minor}";
        Status = status;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void CheckOut(Guid userId, string lockerDisplayName)
    {
        var now = DateTimeOffset.UtcNow;
        if (LockedByUserId.HasValue && LockedByUserId != userId && LockExpiresAtUtc > now)
            throw new DocumentLockedException(lockerDisplayName, LockExpiresAtUtc.Value);

        LockedByUserId = userId;
        LockExpiresAtUtc = now.AddHours(24);
        UpdatedAtUtc = now;
    }

    public void CheckIn(Guid userId, bool isAdminOverride)
    {
        if (LockedByUserId.HasValue && LockedByUserId != userId && LockExpiresAtUtc > DateTimeOffset.UtcNow && !isAdminOverride)
            throw new DocumentLockedException("otro usuario", LockExpiresAtUtc.Value);

        LockedByUserId = null;
        LockExpiresAtUtc = null;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void SubmitForReview(Guid actorUserId)
    {
        if (LockedByUserId.HasValue && LockedByUserId != actorUserId && LockExpiresAtUtc > DateTimeOffset.UtcNow)
            throw new DocumentLockedException("usuario en edición", LockExpiresAtUtc.Value);

        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.EnRevision);
        Status = DocumentStatus.EnRevision;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void ReturnWithObservations(string observation)
    {
        if (string.IsNullOrWhiteSpace(observation) || observation.Trim().Length < 15)
            throw new TrdValidationException("La observación de devolución debe tener al menos 15 caracteres.");

        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.ConObservaciones);
        Status = DocumentStatus.ConObservaciones;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void IncrementMinorVersion(string updatedFilename)
    {
        CurrentMinorVersion += 1;
        CurrentVersionTag = $"v{CurrentMajorVersion}.{CurrentMinorVersion}";
        OfficialFilename = updatedFilename;
        Status = DocumentStatus.EnElaboracion;
        LockedByUserId = null;
        LockExpiresAtUtc = null;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void ApproveAndPromoteMajorVersion(string approvedFilename)
    {
        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.Aprobado);
        CurrentMajorVersion += 1;
        CurrentMinorVersion = 0;
        CurrentVersionTag = $"v{CurrentMajorVersion}.0";
        OfficialFilename = approvedFilename;
        Status = DocumentStatus.Aprobado;
        LockedByUserId = null;
        LockExpiresAtUtc = null;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }

    public void Archive()
    {
        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.Archivado);
        Status = DocumentStatus.Archivado;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
}

public sealed class DocumentVersion
{
    public Guid Id { get; set; }
    public Guid DocumentRecordId { get; set; }
    public int MajorVersion { get; set; }
    public int MinorVersion { get; set; }
    public string VersionTag { get; set; } = "v0.1";
    public string RelativeUncPath { get; set; } = string.Empty;
    public string FileExtension { get; set; } = string.Empty;
    public string MimeType { get; set; } = string.Empty;
    public long FileSizeBytes { get; set; }
    public string Sha256Hash { get; set; } = string.Empty;
    public bool IsPdfaCompliant { get; set; }
    public string? ReviewObservation { get; set; }
    public Guid UploadedByUserId { get; set; }
    public DateTimeOffset UploadedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class DocumentComment
{
    public Guid Id { get; set; }
    public Guid DocumentRecordId { get; set; }
    public Guid? DocumentVersionId { get; set; }
    public Guid AuthorUserId { get; set; }
    public string AuthorRoleName { get; set; } = string.Empty;
    public CommentType CommentType { get; set; } = CommentType.Observacion;
    public string Body { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AuditLogEntry
{
    public long SequenceId { get; set; }
    public Guid EventId { get; set; } = Guid.NewGuid();
    public DateTimeOffset TimestampUtc { get; set; } = DateTimeOffset.UtcNow;
    public Guid? ActorUserId { get; set; }
    public string ActorUsername { get; set; } = string.Empty;
    public string ActorRole { get; set; } = string.Empty;
    public string? TerritorialCode { get; set; }
    public string ActionCode { get; set; } = string.Empty;
    public string TargetEntity { get; set; } = string.Empty;
    public string TargetId { get; set; } = string.Empty;
    public string DetailSummary { get; set; } = string.Empty;
    public string? FileSha256 { get; set; }
    public string? IpAddress { get; set; }
    public string PreviousEntryHash { get; set; } = string.Empty;
    public string EntryHash { get; set; } = string.Empty;
}

public sealed class LegacyMigrationItem
{
    public string Id { get; set; } = string.Empty;
    public string Filename { get; set; } = string.Empty;
    public string SourcePath { get; set; } = string.Empty;
    public string SizeLabel { get; set; } = string.Empty;
    public string DefaultExpedienteCode { get; set; } = string.Empty;
    public string DefaultSubseriesCode { get; set; } = string.Empty;
    public bool IsMigrated { get; set; }
    public Guid? MigratedDocumentId { get; set; }
    public DateTimeOffset? MigratedAtUtc { get; set; }
}
