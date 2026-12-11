using MediatR;
using SGDRC.Application.Abstractions;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Application.Features.Expedientes;

public sealed record CloseExpedienteWithFuidCommand(Guid ExpedienteId) : IRequest<byte[]>;

public sealed class CloseExpedienteWithFuidHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IFuidExportGenerator fuidGenerator,
    IAuditHashChain audit)
    : IRequestHandler<CloseExpedienteWithFuidCommand, byte[]>
{
    public async Task<byte[]> Handle(CloseExpedienteWithFuidCommand cmd, CancellationToken ct)
    {
        var expediente = db.Expedientes.FirstOrDefault(e => e.Id == cmd.ExpedienteId)
            ?? throw new TrdValidationException("Expediente no encontrado.");

        if (!currentUser.HasNationalScope && currentUser.TerritorialId != expediente.TerritorialId)
            throw new TerritorialAccessDeniedException(currentUser.RoleName, expediente.TerritorialId.ToString());

        expediente.Documents = db.DocumentRecords.Where(d => d.ExpedienteId == expediente.Id).ToList();
        expediente.CloseWithFuid(currentUser.UserId);
        await db.SaveChangesAsync(ct);

        var program = db.AcademicPrograms.First(p => p.Id == expediente.ProgramId);
        var territorial = db.Territorials.First(t => t.Id == expediente.TerritorialId);
        var fuidBytes = fuidGenerator.GenerateFuidCsv(expediente, program, territorial);

        await audit.AppendAsync(
            "CIERRE_EXPEDIENTE_FUID",
            "Expediente",
            expediente.Code,
            $"Cierre administrativo del expediente '{expediente.Code}' y generación de FUID (Acuerdo AGN 042) con {expediente.Documents.Count} folios.",
            null,
            ct);

        return fuidBytes;
    }
}

public sealed record OpenExpedienteCommand(
    string SniesCode,
    string ProcessType,
    short TerritorialId) : IRequest<OpenExpedienteResponse>;

public sealed record OpenExpedienteResponse(
    Guid ExpedienteId,
    string Code,
    string SniesCode,
    string ProgramName);

public sealed class OpenExpedienteHandler(
    ISgdrcDbContext db,
    ICurrentUserContext currentUser,
    IAuditHashChain audit)
    : IRequestHandler<OpenExpedienteCommand, OpenExpedienteResponse>
{
    public async Task<OpenExpedienteResponse> Handle(OpenExpedienteCommand cmd, CancellationToken ct)
    {
        var program = db.AcademicPrograms.FirstOrDefault(p => p.SniesCode == cmd.SniesCode.Trim())
            ?? throw new Domain.Exceptions.TrdValidationException($"No existe un programa académico con SNIES '{cmd.SniesCode}'.");

        var territorial = db.Territorials.FirstOrDefault(t => t.Id == cmd.TerritorialId)
            ?? throw new Domain.Exceptions.TrdValidationException("Territorial inválida.");

        var seq = db.Expedientes.Count() + 1;
        var year = DateTime.UtcNow.Year;
        var code = $"EXP-{program.SniesCode}-{year}-{seq}";

        var expediente = new Domain.Entities.Expediente
        {
            Id = Guid.NewGuid(),
            Code = code,
            ProgramId = program.Id,
            TerritorialId = territorial.Id,
            SeriesId = 1,
            ProcessType = cmd.ProcessType.Trim().ToUpperInvariant(),
            Status = Domain.Enums.ExpedienteStatus.EnElaboracion,
            CurrentStage = 1,
            RelativeFolderPath = $"{territorial.Code}/{program.SniesCode}/{code}",
            CreatedByUserId = currentUser.UserId,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        db.Add(expediente);
        await db.SaveChangesAsync(ct);

        await audit.AppendAsync(
            "APERTURA_EXPEDIENTE",
            "Expediente",
            expediente.Code,
            $"Apertura de expediente '{expediente.Code}' para SNIES {program.SniesCode} ({program.Name}).",
            null,
            ct);

        return new OpenExpedienteResponse(expediente.Id, expediente.Code, program.SniesCode, program.Name);
    }
}

public sealed record GeneratePreliminaryFuidQuery(Guid ExpedienteId) : IRequest<(string Code, byte[] CsvBytes)>;

public sealed class GeneratePreliminaryFuidHandler(
    ISgdrcDbContext db,
    IFuidExportGenerator fuidGenerator)
    : IRequestHandler<GeneratePreliminaryFuidQuery, (string Code, byte[] CsvBytes)>
{
    public Task<(string Code, byte[] CsvBytes)> Handle(GeneratePreliminaryFuidQuery query, CancellationToken ct)
    {
        var expediente = db.Expedientes.FirstOrDefault(e => e.Id == query.ExpedienteId)
            ?? throw new Domain.Exceptions.TrdValidationException("Expediente no encontrado.");

        expediente.Documents = db.DocumentRecords.Where(d => d.ExpedienteId == expediente.Id).ToList();
        var program = db.AcademicPrograms.First(p => p.Id == expediente.ProgramId);
        var territorial = db.Territorials.First(t => t.Id == expediente.TerritorialId);
        var bytes = fuidGenerator.GenerateFuidCsv(expediente, program, territorial);
        return Task.FromResult((expediente.Code, bytes));
    }
}
