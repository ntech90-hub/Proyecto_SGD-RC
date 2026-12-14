using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Domain.Services;
/// <summary>
/// Representa la entidad o concepto de DocumentStateMachine utilizado por la aplicación.
/// </summary>
public static class DocumentStateMachine
{
    private static readonly IReadOnlyDictionary<DocumentStatus, DocumentStatus[]> AllowedTransitions =
        new Dictionary<DocumentStatus, DocumentStatus[]>
        {
            [DocumentStatus.Borrador] = [DocumentStatus.EnElaboracion, DocumentStatus.EnRevision],
            [DocumentStatus.EnElaboracion] = [DocumentStatus.EnRevision],
            [DocumentStatus.EnRevision] = [DocumentStatus.Aprobado, DocumentStatus.ConObservaciones],
            [DocumentStatus.ConObservaciones] = [DocumentStatus.EnElaboracion, DocumentStatus.EnRevision],
            [DocumentStatus.Aprobado] = [DocumentStatus.Archivado],
            [DocumentStatus.Archivado] = []
        };
    /// <summary>
    /// Ejecuta la operación asociada con EnsureValidTransition.
    /// </summary>
    public static void EnsureValidTransition(DocumentStatus current, DocumentStatus target)
    {
        if (!AllowedTransitions.TryGetValue(current, out var allowed) || !allowed.Contains(target))
            throw new InvalidDocumentTransitionException(current.ToString(), target.ToString());
    }
}
