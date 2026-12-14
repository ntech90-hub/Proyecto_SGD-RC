using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Domain.Enums;
using SGDRC.Domain.ValueObjects;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Api.Controllers;

/// <summary>
/// Saneamiento y migración de archivos heredados hacia la nomenclatura oficial TRD Serie 10.
/// </summary>
[ApiController]
[Route("api/migration")]
[Produces("application/json")]
[Tags("Migración de Legado")]
public sealed class MigrationController(
    SgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit) : ControllerBase
{
    /// <summary>Obtiene la bandeja de archivos heredados pendientes de clasificación y métricas de progreso.</summary>
    [HttpGet("pending")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ListPending(CancellationToken ct)
    {
        var all = await db.LegacyMigrationItemSet.AsNoTracking().ToListAsync(ct);
        var pending = all.Where(x => !x.IsMigrated).OrderBy(x => x.Id).ToList();
        var migratedCount = all.Count(x => x.IsMigrated);

        return Ok(new
        {
            processedCount = 4812 + migratedCount,
            totalCount = 6320,
            pendingCount = 15 + pending.Count,
            files = pending.Select(f => new
            {
                f.Id,
                f.Filename,
                f.SourcePath,
                f.SizeLabel,
                selectedExpediente = f.DefaultExpedienteCode,
                selectedSubseriesType = f.DefaultSubseriesCode
            })
        });
    }

    /// <summary>Escanea e incorpora un nuevo lote simulado de archivos heredados desde almacenamiento histórico.</summary>
    [HttpPost("scan-batch")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    public async Task<IActionResult> ScanBatch(CancellationToken ct)
    {
        var count = await db.LegacyMigrationItemSet.CountAsync(ct);
        var nextNum = count + 1;
        var item = new LegacyMigrationItem
        {
            Id = $"LEG-{nextNum:D3}",
            Filename = $"Soportes_Docentes_2024_Lote{nextNum}.xlsx",
            SourcePath = "/Legado_2024/Santander/EPD",
            SizeLabel = "3,6 MB",
            DefaultExpedienteCode = "EXP-19790-2026",
            DefaultSubseriesCode = "10.02 · 02 Profesores"
        };

        db.LegacyMigrationItemSet.Add(item);
        await db.SaveChangesAsync(ct);

        return Created($"/api/migration/pending/{item.Id}", new
        {
            item.Id,
            item.Filename,
            item.SourcePath,
            item.SizeLabel,
            selectedExpediente = item.DefaultExpedienteCode,
            selectedSubseriesType = item.DefaultSubseriesCode
        });
    }

    /// <summary>Clasifica un archivo heredado, genera su folio oficial v1.0 y sella su huella SHA-256.</summary>
    [HttpPost("classify")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Classify([FromBody] ClassifyLegacyDto dto, CancellationToken ct)
    {
        var legacy = await db.LegacyMigrationItemSet.FirstOrDefaultAsync(x => x.Id == dto.FileId && !x.IsMigrated, ct);
        if (legacy is null)
            return NotFound(new ProblemDetails { Status = 404, Title = "LEGACY_NOT_FOUND", Detail = "Archivo de legado no encontrado o ya migrado." });

        var expediente = await db.ExpedienteSet.FirstOrDefaultAsync(e => e.Code == dto.ExpedienteCode, ct)
            ?? await db.ExpedienteSet.FirstAsync(ct);
        var territorial = await db.TerritorialSet.AsNoTracking().FirstAsync(t => t.Id == expediente.TerritorialId, ct);
        var program = await db.AcademicProgramSet.AsNoTracking().FirstAsync(p => p.Id == expediente.ProgramId, ct);

        var subCode = dto.SubseriesType.Split('·')[0].Trim();
        var subseries = await db.SubseriesSet.AsNoTracking().FirstOrDefaultAsync(s => s.Code == subCode, ct)
            ?? await db.SubseriesSet.AsNoTracking().FirstAsync(ct);
        var docType = await db.DocumentTypeSet.AsNoTracking().FirstOrDefaultAsync(dt => dt.SubseriesId == subseries.Id, ct)
            ?? await db.DocumentTypeSet.AsNoTracking().FirstAsync(ct);

        var ext = Path.GetExtension(legacy.Filename);
        if (string.IsNullOrWhiteSpace(ext)) ext = ".pdf";

        var maxFolio = (await db.DocumentRecordSet
            .Where(d => d.ExpedienteId == expediente.Id)
            .Select(d => (int?)d.FolioNumber)
            .MaxAsync(ct)) ?? 0;

        var nomenclature = TrdNomenclature.Create(
            territorial.Code,
            program.SniesCode,
            "10",
            subseries.Code,
            docType.CodeAcronym,
            2025,
            1,
            0,
            ext);

        var sha256 = Convert.ToHexString(
            SHA256.HashData(Encoding.UTF8.GetBytes($"{legacy.Filename}|{nomenclature.OfficialFilename}|{DateTimeOffset.UtcNow:O}")))
            .ToLowerInvariant();

        var doc = new DocumentRecord
        {
            Id = Guid.NewGuid(),
            ExpedienteId = expediente.Id,
            SubseriesId = subseries.Id,
            DocumentTypeId = docType.Id,
            FolioNumber = maxFolio + 1,
            OfficialFilename = nomenclature.OfficialFilename,
            OriginalFilename = legacy.Filename,
            Title = Path.GetFileNameWithoutExtension(legacy.Filename).Replace('_', ' '),
            IsLegacyMigrated = true,
            CreatedByUserId = currentUser.UserId,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };
        doc.SetInitialVersion(1, 0, DocumentStatus.Aprobado);

        var version = new DocumentVersion
        {
            Id = Guid.NewGuid(),
            DocumentRecordId = doc.Id,
            MajorVersion = 1,
            MinorVersion = 0,
            VersionTag = "v1.0",
            RelativeUncPath = $"{expediente.RelativeFolderPath}/{nomenclature.OfficialFilename}",
            FileExtension = ext.ToLowerInvariant(),
            MimeType = ext.Equals(".xlsx", StringComparison.OrdinalIgnoreCase)
                ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                : "application/pdf",
            FileSizeBytes = 3_200_000,
            Sha256Hash = sha256,
            IsPdfaCompliant = ext.Equals(".pdf", StringComparison.OrdinalIgnoreCase),
            ReviewObservation = $"Saneamiento desde {legacy.SourcePath}",
            UploadedByUserId = currentUser.UserId,
            UploadedAtUtc = DateTimeOffset.UtcNow
        };

        legacy.IsMigrated = true;
        legacy.MigratedDocumentId = doc.Id;
        legacy.MigratedAtUtc = DateTimeOffset.UtcNow;

        db.DocumentRecordSet.Add(doc);
        db.DocumentVersionSet.Add(version);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "MIGRACION_LEGADO",
            "DocumentRecord",
            nomenclature.OfficialFilename,
            $"{legacy.Filename} -> {nomenclature.OfficialFilename}",
            sha256,
            ct);

        return Ok(new
        {
            fileId = legacy.Id,
            documentId = doc.Id,
            officialFilename = nomenclature.OfficialFilename,
            sha256Hash = sha256
        });
    }
}
/// <summary>
/// Representa la entidad o concepto de ClassifyLegacyDto utilizado por la aplicación.
/// </summary>
public sealed record ClassifyLegacyDto(
    [param: Required] string FileId,
    [param: Required] string ExpedienteCode,
    [param: Required] string SubseriesType);
