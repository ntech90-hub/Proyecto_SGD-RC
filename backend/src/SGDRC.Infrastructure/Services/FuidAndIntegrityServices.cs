using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Entities;
using SGDRC.Infrastructure.Persistence;

namespace SGDRC.Infrastructure.Services;
/// <summary>
/// Representa la entidad o concepto de FuidCsvExportService utilizado por la aplicación.
/// </summary>
public sealed class FuidCsvExportService : IFuidExportGenerator
{
    /// <summary>
    /// Ejecuta la operación asociada con GenerateFuidCsv.
    /// </summary>
    public byte[] GenerateFuidCsv(Expediente expediente, AcademicProgram program, Territorial territorial)
    {
        var sb = new StringBuilder();
        sb.AppendLine("No_Orden;Codigo_Dependencia;Serie;Nombre_Serie;Folio_Inicial;Folio_Final;Identificador_Documento;Titulo;Estado;Version;Fecha_Extrema;Soporte;Disposicion_Final");

        var orderedDocs = expediente.Documents.OrderBy(d => d.FolioNumber).ToList();
        for (var i = 0; i < orderedDocs.Count; i++)
        {
            var doc = orderedDocs[i];
            sb.AppendLine(string.Join(';',
                i + 1,
                territorial.ManualDependency,
                "10",
                $"Registros Calificados - {program.Name} (SNIES {program.SniesCode})",
                doc.FolioNumber,
                doc.FolioNumber,
                doc.OfficialFilename,
                doc.Title.Replace(';', ','),
                doc.Status,
                doc.CurrentVersionTag,
                doc.UpdatedAtUtc.ToString("yyyy-MM-dd"),
                "Electronico (PDF/A - Red SMB)",
                "Conservacion Total"));
        }

        return Encoding.UTF8.GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
    }
}
/// <summary>
/// Representa la entidad o concepto de NightlyIntegrityWorker utilizado por la aplicación.
/// </summary>
public sealed class NightlyIntegrityWorker(
    IServiceScopeFactory scopeFactory,
    ILogger<NightlyIntegrityWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<SgdrcDbContext>();
                var storage = scope.ServiceProvider.GetRequiredService<INetworkShareStorage>();
                var audit = scope.ServiceProvider.GetRequiredService<IAuditHashChain>();

                var chainStatus = await audit.VerifyChainAsync(stoppingToken);
                var versions = await db.DocumentVersionSet.AsNoTracking().ToListAsync(stoppingToken);
                var mismatches = 0;

                foreach (var version in versions)
                {
                    var valid = await storage.VerifyFileHashAsync(version.RelativeUncPath, version.Sha256Hash, stoppingToken);
                    if (!valid) mismatches++;
                }

                logger.LogInformation(
                    "NightlyIntegrityWorker completado: Cadena={ChainIntact} ({Total} eventos), Binarios={Checked}, Discrepancias={Mismatches}",
                    chainStatus.IsIntact, chainStatus.TotalEntries, versions.Count, mismatches);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Error en ejecución nocturna de integridad SHA-256.");
            }

            await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
        }
    }
}
