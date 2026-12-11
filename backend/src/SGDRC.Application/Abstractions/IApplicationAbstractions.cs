using SGDRC.Domain.Entities;

namespace SGDRC.Application.Abstractions;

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

public sealed record StoredFileResult(
    string RelativeUncPath,
    string Sha256Hash,
    long FileSizeBytes);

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

public interface IFuidExportGenerator
{
    byte[] GenerateFuidCsv(Expediente expediente, AcademicProgram program, Territorial territorial);
}
