using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Infrastructure.Auditing;
/// <summary>
/// Representa la entidad o concepto de AuditHashChainService utilizado por la aplicación.
/// </summary>
public sealed class AuditHashChainService(
    SgdrcDbContext db,
    ICurrentUserContext currentUser)
    : IAuditHashChain
{
    /// <summary>
    /// Ejecuta la operación asociada con AppendAsync.
    /// </summary>
    public async Task<AuditLogEntry> AppendAsync(
        string actionCode,
        string targetEntity,
        string targetId,
        string detailSummary,
        string? fileSha256,
        CancellationToken cancellationToken)
    {
        var lastHash = await db.AuditLogEntrySet
            .OrderByDescending(e => e.SequenceId)
            .Select(e => e.EntryHash)
            .FirstOrDefaultAsync(cancellationToken) ?? new string('0', 64);

        var eventId = Guid.NewGuid();
        var nowUtc = DateTimeOffset.UtcNow;
        var entryHash = ComputeEntryHash(
            eventId,
            nowUtc,
            currentUser.Username,
            actionCode,
            targetId,
            fileSha256,
            lastHash);

        var entry = new AuditLogEntry
        {
            EventId = eventId,
            TimestampUtc = nowUtc,
            ActorUserId = currentUser.UserId == Guid.Empty ? null : currentUser.UserId,
            ActorUsername = currentUser.Username,
            ActorRole = currentUser.RoleName,
            TerritorialCode = currentUser.TerritorialCode,
            ActionCode = actionCode,
            TargetEntity = targetEntity,
            TargetId = targetId,
            DetailSummary = detailSummary,
            FileSha256 = fileSha256,
            IpAddress = currentUser.IpAddress,
            PreviousEntryHash = lastHash,
            EntryHash = entryHash
        };

        db.AuditLogEntrySet.Add(entry);
        await db.SaveChangesAsync(cancellationToken);
        return entry;
    }
    /// <summary>
    /// Ejecuta la operación asociada con VerifyChainAsync.
    /// </summary>
    public async Task<(long TotalEntries, long? BrokenSequenceId, bool IsIntact)> VerifyChainAsync(
        CancellationToken cancellationToken)
    {
        var entries = await db.AuditLogEntrySet
            .OrderBy(e => e.SequenceId)
            .AsNoTracking()
            .ToListAsync(cancellationToken);

        var expectedPrev = new string('0', 64);
        long count = 0;

        foreach (var entry in entries)
        {
            count++;
            if (!string.Equals(entry.PreviousEntryHash, expectedPrev, StringComparison.OrdinalIgnoreCase))
                return (count, entry.SequenceId, false);

            var recomputed = ComputeEntryHash(
                entry.EventId,
                entry.TimestampUtc,
                entry.ActorUsername,
                entry.ActionCode,
                entry.TargetId,
                entry.FileSha256,
                entry.PreviousEntryHash);

            if (!string.Equals(entry.EntryHash, recomputed, StringComparison.OrdinalIgnoreCase))
                return (count, entry.SequenceId, false);

            expectedPrev = entry.EntryHash;
        }

        return (count, null, true);
    }
    /// <summary>
    /// Ejecuta la operación asociada con ComputeEntryHash.
    /// </summary>
    public static string ComputeEntryHash(
        Guid eventId,
        DateTimeOffset timestampUtc,
        string actorUsername,
        string actionCode,
        string targetId,
        string? fileSha256,
        string previousEntryHash)
    {
        var payload = $"{eventId:D}|{timestampUtc.UtcDateTime:yyyy-MM-ddTHH:mm:ss.ffffffZ}|{actorUsername}|{actionCode}|{targetId}|{fileSha256 ?? string.Empty}|{previousEntryHash}";
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(payload));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }
}
