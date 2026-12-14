using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;
using SGDRC.Domain.Services;

namespace SGDRC.Domain.Entities;
/// <summary>
/// Representa la entidad o concepto de Territorial utilizado por la aplicación.
/// </summary>
public sealed class Territorial
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de ManualDependency.
    /// </summary>
    public string ManualDependency { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de HeadquartersCity.
    /// </summary>
    public string HeadquartersCity { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de DepartmentNames.
    /// </summary>
    public string[] DepartmentNames { get; set; } = [];
    /// <summary>
    /// Obtiene o establece el valor de HexColor.
    /// </summary>
    public string HexColor { get; set; } = "#0F62AC";
    /// <summary>
    /// Obtiene o establece el valor de IsCentral.
    /// </summary>
    public bool IsCentral { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IsActive.
    /// </summary>
    public bool IsActive { get; set; } = true;
}
public sealed class Role
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Scope.
    /// </summary>
    public string Scope { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Permissions.
    /// </summary>
    public string Permissions { get; set; } = "{}";
}
public sealed class User
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ExternalAdId.
    /// </summary>
    public string ExternalAdId { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Username.
    /// </summary>
    public string Username { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de FullName.
    /// </summary>
    public string FullName { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Email.
    /// </summary>
    public string Email { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short? TerritorialId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IsActive.
    /// </summary>
    public bool IsActive { get; set; } = true;
    /// <summary>
    /// Obtiene o establece el valor de LastLoginUtc.
    /// </summary>
    public DateTimeOffset? LastLoginUtc { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de UserRoles.
    /// </summary>
    public List<UserRole> UserRoles { get; set; } = [];
}
public sealed class UserRole
{
    /// <summary>
    /// Obtiene o establece el valor de UserId.
    /// </summary>
    public Guid UserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de RoleId.
    /// </summary>
    public short RoleId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short? TerritorialId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de AssignedAtUtc.
    /// </summary>
    public DateTimeOffset AssignedAtUtc { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Role.
    /// </summary>
    public Role Role { get; set; } = null!;
}
public sealed class ContractorAssignment
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de UserId.
    /// </summary>
    public Guid UserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ContractNumber.
    /// </summary>
    public string ContractNumber { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de ObjectSummary.
    /// </summary>
    public string ObjectSummary { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short TerritorialId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ProgramSnies.
    /// </summary>
    public string? ProgramSnies { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de StartDate.
    /// </summary>
    public DateOnly StartDate { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de EndDate.
    /// </summary>
    public DateOnly EndDate { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IsRevoked.
    /// </summary>
    public bool IsRevoked { get; set; }
    public bool IsCurrentlyValid(DateOnly todayUtc) =>
        !IsRevoked && todayUtc >= StartDate && todayUtc <= EndDate;
}
public sealed class Series
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Description.
    /// </summary>
    public string? Description { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IsActive.
    /// </summary>
    public bool IsActive { get; set; } = true;
    /// <summary>
    /// Obtiene o establece el valor de Subseries.
    /// </summary>
    public List<Subseries> Subseries { get; set; } = [];
}
public sealed class Subseries
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SeriesId.
    /// </summary>
    public short SeriesId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de RetentionGestion.
    /// </summary>
    public short RetentionGestion { get; set; } = 5;
    /// <summary>
    /// Obtiene o establece el valor de RetentionCentral.
    /// </summary>
    public short RetentionCentral { get; set; } = 10;
    /// <summary>
    /// Obtiene o establece el valor de FinalDisposition.
    /// </summary>
    public string FinalDisposition { get; set; } = "Conservación Total";
    /// <summary>
    /// Obtiene o establece el valor de AllowedExtensions.
    /// </summary>
    public string AllowedExtensions { get; set; } = ".pdf,.docx,.xlsx";
    /// <summary>
    /// Obtiene o establece el valor de RequiresPdfaClose.
    /// </summary>
    public bool RequiresPdfaClose { get; set; } = true;
    /// <summary>
    /// Obtiene o establece el valor de IsActive.
    /// </summary>
    public bool IsActive { get; set; } = true;
    /// <summary>
    /// Obtiene o establece el valor de DocumentTypes.
    /// </summary>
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
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SubseriesId.
    /// </summary>
    public short SubseriesId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de CodeAcronym.
    /// </summary>
    public string CodeAcronym { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de SacesProcedure.
    /// </summary>
    public string? SacesProcedure { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IsMandatory.
    /// </summary>
    public bool IsMandatory { get; set; }
}
public sealed class QualityFactor
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public short Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de WeightPct.
    /// </summary>
    public short WeightPct { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Description.
    /// </summary>
    public string? Description { get; set; }
}
public sealed class AcademicProgram
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SniesCode.
    /// </summary>
    public string SniesCode { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Name.
    /// </summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de EducationLevel.
    /// </summary>
    public string EducationLevel { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Modality.
    /// </summary>
    public string Modality { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short TerritorialId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de RcResolution.
    /// </summary>
    public string? RcResolution { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de RcExpirationDate.
    /// </summary>
    public DateOnly? RcExpirationDate { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de HighQualityStatus.
    /// </summary>
    public string HighQualityStatus { get; set; } = "Elegible CNA";
    /// <summary>
    /// Obtiene o establece el valor de ProgressPct.
    /// </summary>
    public short ProgressPct { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Credits.
    /// </summary>
    public int Credits { get; set; } = 24;
    /// <summary>
    /// Obtiene o establece el valor de DurationSemesters.
    /// </summary>
    public int DurationSemesters { get; set; } = 2;
    /// <summary>
    /// Obtiene o establece el valor de TitleAwarded.
    /// </summary>
    public string TitleAwarded { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de City.
    /// </summary>
    public string City { get; set; } = "Bogotá";
    /// <summary>
    /// Obtiene o establece el valor de AdmissionPeriod.
    /// </summary>
    public string AdmissionPeriod { get; set; } = "Semestral";
    /// <summary>
    /// Obtiene o establece el valor de CreatedYear.
    /// </summary>
    public string CreatedYear { get; set; } = "2026";
    /// <summary>
    /// Obtiene o establece el valor de KnowledgeArea.
    /// </summary>
    public string KnowledgeArea { get; set; } = "Economía, administración, contaduría y afines";
}
public sealed class Expediente
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Code.
    /// </summary>
    public string Code { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de ProgramId.
    /// </summary>
    public Guid ProgramId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short TerritorialId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SeriesId.
    /// </summary>
    public short SeriesId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ProcessType.
    /// </summary>
    public string ProcessType { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Status.
    /// </summary>
    public ExpedienteStatus Status { get; set; } = ExpedienteStatus.EnElaboracion;
    /// <summary>
    /// Obtiene o establece el valor de CurrentStage.
    /// </summary>
    public short CurrentStage { get; set; } = 1;
    /// <summary>
    /// Obtiene o establece el valor de SacesRadicado.
    /// </summary>
    public string? SacesRadicado { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SacesRadicadoDate.
    /// </summary>
    public DateOnly? SacesRadicadoDate { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de DueDate.
    /// </summary>
    public DateOnly? DueDate { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ClosedAtUtc.
    /// </summary>
    public DateTimeOffset? ClosedAtUtc { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ClosedByUserId.
    /// </summary>
    public Guid? ClosedByUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de RelativeFolderPath.
    /// </summary>
    public string RelativeFolderPath { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de CreatedByUserId.
    /// </summary>
    public Guid CreatedByUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de CreatedAtUtc.
    /// </summary>
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    /// <summary>
    /// Obtiene o establece el valor de Documents.
    /// </summary>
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
/// <summary>
/// Representa la entidad o concepto de DocumentRecord utilizado por la aplicación.
/// </summary>
public sealed class DocumentRecord
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ExpedienteId.
    /// </summary>
    public Guid ExpedienteId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de SubseriesId.
    /// </summary>
    public short SubseriesId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de DocumentTypeId.
    /// </summary>
    public short DocumentTypeId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de FactorId.
    /// </summary>
    public short? FactorId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de FolioNumber.
    /// </summary>
    public int FolioNumber { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de OfficialFilename.
    /// </summary>
    public string OfficialFilename { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de OriginalFilename.
    /// </summary>
    public string OriginalFilename { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Title.
    /// </summary>
    public string Title { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Status.
    /// </summary>
    public DocumentStatus Status { get; private set; } = DocumentStatus.EnElaboracion;
    /// <summary>
    /// Obtiene o establece el valor de CurrentMajorVersion.
    /// </summary>
    public int CurrentMajorVersion { get; private set; } = 0;
    /// <summary>
    /// Obtiene o establece el valor de CurrentMinorVersion.
    /// </summary>
    public int CurrentMinorVersion { get; private set; } = 1;
    /// <summary>
    /// Obtiene o establece el valor de CurrentVersionTag.
    /// </summary>
    public string CurrentVersionTag { get; private set; } = "v0.1";
    /// <summary>
    /// Obtiene o establece el valor de LockedByUserId.
    /// </summary>
    public Guid? LockedByUserId { get; private set; }
    /// <summary>
    /// Obtiene o establece el valor de LockExpiresAtUtc.
    /// </summary>
    public DateTimeOffset? LockExpiresAtUtc { get; private set; }
    /// <summary>
    /// Obtiene o establece el valor de IsLegacyMigrated.
    /// </summary>
    public bool IsLegacyMigrated { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de CreatedByUserId.
    /// </summary>
    public Guid CreatedByUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de CreatedAtUtc.
    /// </summary>
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    /// <summary>
    /// Obtiene o establece el valor de UpdatedAtUtc.
    /// </summary>
    public DateTimeOffset UpdatedAtUtc { get; private set; } = DateTimeOffset.UtcNow;
    /// <summary>
    /// Obtiene o establece el valor de Versions.
    /// </summary>
    public List<DocumentVersion> Versions { get; set; } = [];
    /// <summary>
    /// Obtiene o establece el valor de Comments.
    /// </summary>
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
    /// <summary>
    /// Ejecuta la operación asociada con CheckIn.
    /// </summary>
    public void CheckIn(Guid userId, bool isAdminOverride)
    {
        if (LockedByUserId.HasValue && LockedByUserId != userId && LockExpiresAtUtc > DateTimeOffset.UtcNow && !isAdminOverride)
            throw new DocumentLockedException("otro usuario", LockExpiresAtUtc.Value);

        LockedByUserId = null;
        LockExpiresAtUtc = null;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
    /// <summary>
    /// Ejecuta la operación asociada con SubmitForReview.
    /// </summary>
    public void SubmitForReview(Guid actorUserId)
    {
        if (LockedByUserId.HasValue && LockedByUserId != actorUserId && LockExpiresAtUtc > DateTimeOffset.UtcNow)
            throw new DocumentLockedException("usuario en edición", LockExpiresAtUtc.Value);

        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.EnRevision);
        Status = DocumentStatus.EnRevision;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
    /// <summary>
    /// Ejecuta la operación asociada con ReturnWithObservations.
    /// </summary>
    public void ReturnWithObservations(string observation)
    {
        if (string.IsNullOrWhiteSpace(observation) || observation.Trim().Length < 15)
            throw new TrdValidationException("La observación de devolución debe tener al menos 15 caracteres.");

        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.ConObservaciones);
        Status = DocumentStatus.ConObservaciones;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
    /// <summary>
    /// Ejecuta la operación asociada con IncrementMinorVersion.
    /// </summary>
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
    /// <summary>
    /// Ejecuta la operación asociada con ApproveAndPromoteMajorVersion.
    /// </summary>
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
    /// <summary>
    /// Ejecuta la operación asociada con Archive.
    /// </summary>
    public void Archive()
    {
        DocumentStateMachine.EnsureValidTransition(Status, DocumentStatus.Archivado);
        Status = DocumentStatus.Archivado;
        UpdatedAtUtc = DateTimeOffset.UtcNow;
    }
}
/// <summary>
/// Representa la entidad o concepto de DocumentVersion utilizado por la aplicación.
/// </summary>
public sealed class DocumentVersion
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de DocumentRecordId.
    /// </summary>
    public Guid DocumentRecordId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de MajorVersion.
    /// </summary>
    public int MajorVersion { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de MinorVersion.
    /// </summary>
    public int MinorVersion { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de VersionTag.
    /// </summary>
    public string VersionTag { get; set; } = "v0.1";
    /// <summary>
    /// Obtiene o establece el valor de RelativeUncPath.
    /// </summary>
    public string RelativeUncPath { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de FileExtension.
    /// </summary>
    public string FileExtension { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de MimeType.
    /// </summary>
    public string MimeType { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de FileSizeBytes.
    /// </summary>
    public long FileSizeBytes { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de Sha256Hash.
    /// </summary>
    public string Sha256Hash { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de IsPdfaCompliant.
    /// </summary>
    public bool IsPdfaCompliant { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ReviewObservation.
    /// </summary>
    public string? ReviewObservation { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de UploadedByUserId.
    /// </summary>
    public Guid UploadedByUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de UploadedAtUtc.
    /// </summary>
    public DateTimeOffset UploadedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}
public sealed class DocumentComment
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public Guid Id { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de DocumentRecordId.
    /// </summary>
    public Guid DocumentRecordId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de DocumentVersionId.
    /// </summary>
    public Guid? DocumentVersionId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de AuthorUserId.
    /// </summary>
    public Guid AuthorUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de AuthorRoleName.
    /// </summary>
    public string AuthorRoleName { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de CommentType.
    /// </summary>
    public CommentType CommentType { get; set; } = CommentType.Observacion;
    /// <summary>
    /// Obtiene o establece el valor de Body.
    /// </summary>
    public string Body { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de CreatedAtUtc.
    /// </summary>
    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}
public sealed class AuditLogEntry
{
    /// <summary>
    /// Obtiene o establece el valor de SequenceId.
    /// </summary>
    public long SequenceId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de EventId.
    /// </summary>
    public Guid EventId { get; set; } = Guid.NewGuid();
    /// <summary>
    /// Obtiene o establece el valor de TimestampUtc.
    /// </summary>
    public DateTimeOffset TimestampUtc { get; set; } = DateTimeOffset.UtcNow;
    /// <summary>
    /// Obtiene o establece el valor de ActorUserId.
    /// </summary>
    public Guid? ActorUserId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ActorUsername.
    /// </summary>
    public string ActorUsername { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de ActorRole.
    /// </summary>
    public string ActorRole { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TerritorialCode.
    /// </summary>
    public string? TerritorialCode { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de ActionCode.
    /// </summary>
    public string ActionCode { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TargetEntity.
    /// </summary>
    public string TargetEntity { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de TargetId.
    /// </summary>
    public string TargetId { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de DetailSummary.
    /// </summary>
    public string DetailSummary { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de FileSha256.
    /// </summary>
    public string? FileSha256 { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de IpAddress.
    /// </summary>
    public string? IpAddress { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de PreviousEntryHash.
    /// </summary>
    public string PreviousEntryHash { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de EntryHash.
    /// </summary>
    public string EntryHash { get; set; } = string.Empty;
}
public sealed class LegacyMigrationItem
{
    /// <summary>
    /// Obtiene o establece el valor de Id.
    /// </summary>
    public string Id { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de Filename.
    /// </summary>
    public string Filename { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de SourcePath.
    /// </summary>
    public string SourcePath { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de SizeLabel.
    /// </summary>
    public string SizeLabel { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de DefaultExpedienteCode.
    /// </summary>
    public string DefaultExpedienteCode { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de DefaultSubseriesCode.
    /// </summary>
    public string DefaultSubseriesCode { get; set; } = string.Empty;
    /// <summary>
    /// Obtiene o establece el valor de IsMigrated.
    /// </summary>
    public bool IsMigrated { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de MigratedDocumentId.
    /// </summary>
    public Guid? MigratedDocumentId { get; set; }
    /// <summary>
    /// Obtiene o establece el valor de MigratedAtUtc.
    /// </summary>
    public DateTimeOffset? MigratedAtUtc { get; set; }
}
