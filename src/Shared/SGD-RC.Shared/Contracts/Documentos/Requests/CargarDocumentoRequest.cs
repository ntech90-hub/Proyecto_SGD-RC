namespace SGD_RC.Shared.Contracts.Documentos.Requests;

public sealed record CargarDocumentoRequest(
    Guid ExpedienteId,
    string TerritorialCodigo,
    string Snies,
    string CodigoTrd,
    string CondicionDecreto1330,
    string Comentario);

public sealed record DevolverDocumentoRequest(string Observacion);
public sealed record LiberarBloqueoRequest(string Justificacion);


