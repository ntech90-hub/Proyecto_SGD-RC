namespace Sgdrc.Shared.Contracts.Trd;

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int TotalCount,
    int Page,
    int PageSize);

// VersionTrd
public sealed record VersionTrdDto(
    Guid Id,
    string CodigoVersion,
    string ActoAdministrativo,
    DateOnly FechaAprobacion,
    bool Vigente);

public sealed record CreateVersionTrdRequest(
    string CodigoVersion,
    string ActoAdministrativo,
    DateOnly FechaAprobacion,
    bool Vigente);

// Dependencia
public sealed record DependenciaDto(
    Guid Id,
    string CodigoOficinaProductora,
    string Nombre,
    bool Activa,
    Guid? DependenciaPadreId);

public sealed record UpsertDependenciaRequest(
    string CodigoOficinaProductora,
    string Nombre,
    bool Activa,
    Guid? DependenciaPadreId);

// SerieDocumental
public sealed record SerieDocumentalDto(
    Guid Id,
    string Codigo,
    string Nombre,
    string? Descripcion);

public sealed record UpsertSerieDocumentalRequest(
    string Codigo,
    string Nombre,
    string? Descripcion);

// SubserieDocumental
public sealed record SubserieDocumentalDto(
    Guid Id,
    Guid SerieId,
    string Codigo,
    string Nombre);

public sealed record UpsertSubserieDocumentalRequest(
    Guid SerieId,
    string Codigo,
    string Nombre);

// TipoDocumental
public sealed record TipoDocumentalDto(
    Guid Id,
    Guid SubserieId,
    string Nombre,
    string Soporte,
    int OrdenFoliado,
    bool EsObligatorio);

public sealed record UpsertTipoDocumentalRequest(
    Guid SubserieId,
    string Nombre,
    string Soporte,
    int OrdenFoliado,
    bool EsObligatorio);

// AsignacionTrd
public sealed record AsignacionTrdDto(
    Guid Id,
    Guid VersionTrdId,
    Guid DependenciaId,
    Guid SerieId,
    Guid? SubserieId,
    int RetencionArchivoGestionAnios,
    int RetencionArchivoCentralAnios,
    int DisposicionFinal,
    string Procedimiento);

public sealed record UpsertAsignacionTrdRequest(
    Guid VersionTrdId,
    Guid DependenciaId,
    Guid SerieId,
    Guid? SubserieId,
    int RetencionArchivoGestionAnios,
    int RetencionArchivoCentralAnios,
    int DisposicionFinal,
    string Procedimiento);

// Expediente
public sealed record ExpedienteDto(
    Guid Id,
    Guid AsignacionTrdId,
    string CodigoExpediente,
    string Asunto,
    DateOnly FechaApertura,
    DateOnly? FechaCierre,
    int Estado);

public sealed record CreateExpedienteRequest(
    Guid AsignacionTrdId,
    string CodigoExpediente,
    string Asunto,
    DateOnly FechaApertura);

// DocumentoElectronico
public sealed record DocumentoElectronicoDto(
    Guid Id,
    Guid ExpedienteId,
    Guid TipoDocumentalId,
    string NombreArchivo,
    string RutaAlmacenamiento,
    string HashSha256,
    long TamanoBytes,
    int NumeroFolio,
    DateTime FechaIncorporacionUtc);

public sealed record RegisterDocumentoElectronicoRequest(
    Guid ExpedienteId,
    Guid TipoDocumentalId,
    string NombreArchivo,
    string RutaAlmacenamiento,
    string HashSha256,
    long TamanoBytes,
    int NumeroFolio);
