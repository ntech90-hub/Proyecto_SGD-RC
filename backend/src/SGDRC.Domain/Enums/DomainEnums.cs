namespace SGDRC.Domain.Enums;
/// <summary>
/// Representa la entidad o concepto de DocumentStatus utilizado por la aplicación.
/// </summary>
public enum DocumentStatus
{
    Borrador = 1,
    EnElaboracion = 2,
    EnRevision = 3,
    ConObservaciones = 4,
    Aprobado = 5,
    Archivado = 6
}
/// <summary>
/// Representa la entidad o concepto de ExpedienteStatus utilizado por la aplicación.
/// </summary>
public enum ExpedienteStatus
{
    EnElaboracion = 1,
    EnRevision = 2,
    PorRadicar = 3,
    RadicadoSACES = 4,
    CerradoFUID = 5
}
/// <summary>
/// Representa la entidad o concepto de RoleType utilizado por la aplicación.
/// </summary>
public enum RoleType
{
    DocenteContratista = 1,
    CoordinadorTerritorial = 2,
    LiderEntornosVirtuales = 3,
    AdministradorDocumental = 4,
    AdministradorTI = 5
}
/// <summary>
/// Representa la entidad o concepto de CommentType utilizado por la aplicación.
/// </summary>
public enum CommentType
{
    Observacion = 1,
    Devolucion = 2,
    Aprobacion = 3
}
