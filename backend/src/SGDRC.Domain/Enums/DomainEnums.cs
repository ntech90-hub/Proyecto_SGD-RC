namespace SGDRC.Domain.Enums;

public enum DocumentStatus
{
    Borrador = 1,
    EnElaboracion = 2,
    EnRevision = 3,
    ConObservaciones = 4,
    Aprobado = 5,
    Archivado = 6
}

public enum ExpedienteStatus
{
    EnElaboracion = 1,
    EnRevision = 2,
    PorRadicar = 3,
    RadicadoSACES = 4,
    CerradoFUID = 5
}

public enum RoleType
{
    DocenteContratista = 1,
    CoordinadorTerritorial = 2,
    LiderEntornosVirtuales = 3,
    AdministradorDocumental = 4,
    AdministradorTI = 5
}

public enum CommentType
{
    Observacion = 1,
    Devolucion = 2,
    Aprobacion = 3
}
