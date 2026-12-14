using SGDRC.Domain.Entities;

namespace SGDRC.Application.Abstractions;
/// <summary>
/// Representa la entidad o concepto de ICurrentUserContext utilizado por la aplicación.
/// </summary>
public interface ICurrentUserContext
{
    Guid UserId { get; }
    string Username { get; }
    string FullName { get; }
    string RoleCode { get; }
    string RoleName { get; }
    short? TerritorialId { get; }
    string? TerritorialCode { get; }
    string IpAddress { get; }
    bool HasNationalScope { get; }
    bool IsContractor { get; }
}
/// <summary>
/// Representa la entidad o concepto de ISgdrcDbContext utilizado por la aplicación.
/// </summary>
public interface ISgdrcDbContext
{
    IQueryable<Territorial> Territorials { get; }
    IQueryable<Role> Roles { get; }
    IQueryable<User> Users { get; }
    IQueryable<ContractorAssignment> ContractorAssignments { get; }
    IQueryable<Series> Series { get; }
    IQueryable<Subseries> Subseries { get; }
    IQueryable<DocumentType> DocumentTypes { get; }
    IQueryable<QualityFactor> QualityFactors { get; }
    IQueryable<AcademicProgram> AcademicPrograms { get; }
    IQueryable<Expediente> Expedientes { get; }
    IQueryable<DocumentRecord> DocumentRecords { get; }
    IQueryable<DocumentVersion> DocumentVersions { get; }
    IQueryable<DocumentComment> DocumentComments { get; }
    IQueryable<AuditLogEntry> AuditLogEntries { get; }
    IQueryable<LegacyMigrationItem> LegacyMigrationItems { get; }

    void Add<TEntity>(TEntity entity) where TEntity : class;
    Task<int> SaveChangesAsync(CancellationToken cancellationToken);
}
/// <summary>
/// Representa la entidad o concepto de StoredFileResult utilizado por la aplicación.
/// </summary>
public sealed record StoredFileResult(
    string RelativeUncPath,
    string Sha256Hash,
    long FileSizeBytes);
/// <summary>
/// Representa la entidad o concepto de INetworkShareStorage utilizado por la aplicación.
/// </summary>
public interface INetworkShareStorage
{
    Task<StoredFileResult> SaveStreamAtomicallyAsync(
        Stream sourceStream,
        string relativeFolderPath,
        string officialFilename,
        CancellationToken cancellationToken);

    Task<Stream> OpenReadAsync(string relativeUncPath, CancellationToken cancellationToken);
    Task<bool> VerifyFileHashAsync(string relativeUncPath, string expectedSha256, CancellationToken cancellationToken);
}
/// <summary>
/// Representa la entidad o concepto de IAuditHashChain utilizado por la aplicación.
/// </summary>
public interface IAuditHashChain
{
    Task<AuditLogEntry> AppendAsync(
        string actionCode,
        string targetEntity,
        string targetId,
        string detailSummary,
        string? fileSha256,
        CancellationToken cancellationToken);

    Task<(long TotalEntries, long? BrokenSequenceId, bool IsIntact)> VerifyChainAsync(
        CancellationToken cancellationToken);
}
/// <summary>
/// Representa la entidad o concepto de IFuidExportGenerator utilizado por la aplicación.
/// </summary>
public interface IFuidExportGenerator
{
    byte[] GenerateFuidCsv(Expediente expediente, AcademicProgram program, Territorial territorial);
}
