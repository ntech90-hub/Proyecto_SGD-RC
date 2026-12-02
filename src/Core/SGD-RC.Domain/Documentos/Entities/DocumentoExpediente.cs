using SGD_RC.Domain.Abstractions;
using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.ValueObjects;

namespace SGD_RC.Domain.Documentos.Entities;

public enum EstadoDocumento { Borrador, EnRevision, DevueltoConObservaciones, AprobadoFinal, Sellado }

public sealed class DocumentoExpediente : AggregateRoot<Guid>
{
    private readonly List<HistorialVersion> _versiones = [];
    private readonly List<ObservacionRevision> _observaciones = [];

    private DocumentoExpediente() { }

    private DocumentoExpediente(
        Guid id,
        Guid expedienteId,
        string codigoTrd,
        string condicionDecreto1330,
        string creadoPor,
        DateTime creadoEnUtc) : base(id)
    {
        ExpedienteId = expedienteId;
        CodigoTrd = codigoTrd;
        CondicionDecreto1330 = condicionDecreto1330;
        VersionActual = DocumentVersion.InitialDraft;
        Estado = EstadoDocumento.Borrador;
        PasoFlujoActual = 1;
        CreadoPor = creadoPor;
        CreadoEnUtc = creadoEnUtc;
    }

    public Guid ExpedienteId { get; private set; }
    public string CodigoTrd { get; private set; } = string.Empty;
    public string CondicionDecreto1330 { get; private set; } = string.Empty;
    public DocumentVersion VersionActual { get; private set; } = DocumentVersion.InitialDraft;
    public EstadoDocumento Estado { get; private set; }
    public int PasoFlujoActual { get; private set; }
    public CheckOutLock? BloqueoActivo { get; private set; }
    public bool EsInmutable { get; private set; }
    public string CreadoPor { get; private set; } = string.Empty;
    public DateTime CreadoEnUtc { get; private set; }

    public IReadOnlyCollection<HistorialVersion> Versiones => _versiones.AsReadOnly();
    public IReadOnlyCollection<ObservacionRevision> Observaciones => _observaciones.AsReadOnly();

    public static Result<DocumentoExpediente> Crear(
        Guid expedienteId,
        string codigoTrd,
        string condicionDecreto1330,
        string rutaSmb,
        Sha256Hash hashInicial,
        long tamanoBytes,
        string comentario,
        string usuario,
        DateTime ahoraUtc)
    {
        //if (EsInmutable) return Result.Failure<DocumentoExpediente>(Error.Conflict("Doc.Immutable", "El documento es inmutable."));
        if (string.IsNullOrWhiteSpace(codigoTrd))
            return Result.Failure<DocumentoExpediente>(Error.Validation("Doc.TrdRequired", "El código TRD es obligatorio."));

        var doc = new DocumentoExpediente(Guid.NewGuid(), expedienteId, codigoTrd, condicionDecreto1330, usuario, ahoraUtc);
        doc._versiones.Add(new HistorialVersion(Guid.NewGuid(), doc.Id, doc.VersionActual, rutaSmb, hashInicial.Value, tamanoBytes, comentario, usuario, ahoraUtc));
        return Result.Success(doc);
    }

    public Result EjecutarCheckOut(string usuario, DateTime ahoraUtc)
    {
        if (EsInmutable || Estado == EstadoDocumento.Sellado)
            return Result.Failure(Error.Conflict("Doc.Closed", "No se puede bloquear un documento cerrado o sellado."));
        if (BloqueoActivo is not null)
            return Result.Failure(Error.Conflict("Doc.AlreadyLocked", $"Bloqueado por {BloqueoActivo.LockedByUser} desde {BloqueoActivo.LockedAtUtc:u}."));

        BloqueoActivo = new CheckOutLock(usuario, ahoraUtc);
        return Result.Success();
    }

    public Result RegistrarCheckIn(
        string usuario,
        string rutaSmbNuevaVersion,
        Sha256Hash nuevoHash,
        long tamanoBytes,
        string comentario,
        DateTime ahoraUtc)
    {
        if (BloqueoActivo is null || !string.Equals(BloqueoActivo.LockedByUser, usuario, StringComparison.OrdinalIgnoreCase))
            return Result.Failure(Error.Forbidden("Doc.NotLockOwner", "Debe poseer el Check-Out activo para registrar una nueva versión."));

        VersionActual = VersionActual.NextMinor();
        _versiones.Add(new HistorialVersion(Guid.NewGuid(), Id, VersionActual, rutaSmbNuevaVersion, nuevoHash.Value, tamanoBytes, comentario, usuario, ahoraUtc));
        BloqueoActivo = null;
        Estado = EstadoDocumento.EnRevision;
        return Result.Success();
    }

    public Result LiberarBloqueoAdministrativo(string administrador, string justificacion, DateTime ahoraUtc)
    {
        if (BloqueoActivo is null)
            return Result.Failure(Error.NotFound("Doc.NoLock", "El documento no tiene un bloqueo activo."));
        if (string.IsNullOrWhiteSpace(justificacion) || justificacion.Trim().Length < 10)
            return Result.Failure(Error.Validation("Doc.JustificationRequired", "Debe registrar una justificación administrativa mínima de 10 caracteres."));

        _observaciones.Add(new ObservacionRevision(Guid.NewGuid(), Id, $"[LIBERACIÓN CHECK-OUT] {justificacion.Trim()}", administrador, ahoraUtc));
        BloqueoActivo = null;
        return Result.Success();
    }

    public Result DevolverConObservaciones(string revisor, string observacion, DateTime ahoraUtc)
    {
        if (string.IsNullOrWhiteSpace(observacion) || observacion.Trim().Length < 20)
            return Result.Failure(Error.Validation("Doc.ObservationRequired", "La observación de devolución debe tener al menos 20 caracteres."));

        _observaciones.Add(new ObservacionRevision(Guid.NewGuid(), Id, observacion.Trim(), revisor, ahoraUtc));
        Estado = EstadoDocumento.DevueltoConObservaciones;
        PasoFlujoActual = 1;
        return Result.Success();
    }

    public Result AprobarEtapa(string revisor, int totalPasosFlujo, DateTime ahoraUtc)
    {
        if (BloqueoActivo is not null)
            return Result.Failure(Error.Conflict("Doc.LockedOnApproval", "No se puede aprobar un documento con Check-Out activo."));

        if (PasoFlujoActual < totalPasosFlujo)
        {
            PasoFlujoActual++;
            Estado = EstadoDocumento.EnRevision;
            return Result.Success();
        }

        VersionActual = VersionActual.PromoteToMajor();
        Estado = EstadoDocumento.AprobadoFinal;
        _observaciones.Add(new ObservacionRevision(Guid.NewGuid(), Id, $"Aprobado final y promovido a {VersionActual}.", revisor, ahoraUtc));
        return Result.Success();
    }

    public Result SellarInmutable()
    {
        if (BloqueoActivo is not null)
            return Result.Failure(Error.Conflict("Doc.PendingLock", "Existen bloqueos activos en el documento."));
        EsInmutable = true;
        Estado = EstadoDocumento.Sellado;
        return Result.Success();
    }
}

public sealed record HistorialVersion(
    Guid Id,
    Guid DocumentoId,
    DocumentVersion Version,
    string RutaSmb,
    string HashSha256,
    long TamanoBytes,
    string Comentario,
    string Autor,
    DateTime FechaUtc);

public sealed record ObservacionRevision(
    Guid Id,
    Guid DocumentoId,
    string Detalle,
    string Autor,
    DateTime FechaUtc);