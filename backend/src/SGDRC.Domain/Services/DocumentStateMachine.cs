using SGDRC.Domain.Enums;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Domain.Services;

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

    public static void EnsureValidTransition(DocumentStatus current, DocumentStatus target)
    {
        if (!AllowedTransitions.TryGetValue(current, out var allowed) || !allowed.Contains(target))
            throw new InvalidDocumentTransitionException(current.ToString(), target.ToString());
    }
}
