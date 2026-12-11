namespace SGDRC.Domain.Exceptions;

public abstract class DomainException : Exception
{
    public string ErrorCode { get; }
    public int HttpStatusCode { get; }

    protected DomainException(string errorCode, string message, int httpStatusCode = 400)
        : base(message)
    {
        ErrorCode = errorCode;
        HttpStatusCode = httpStatusCode;
    }
}

public sealed class InvalidDocumentTransitionException(string from, string to)
    : DomainException("DOC_INVALID_TRANSITION", $"Transición documental prohibida: '{from}' -> '{to}'.", 409);

public sealed class DocumentLockedException(string lockedBy, DateTimeOffset expiresAt)
    : DomainException("DOC_CHECKOUT_LOCKED", $"El documento está bloqueado en Check-out por {lockedBy} hasta {expiresAt:yyyy-MM-dd HH:mm} UTC.", 423);

public sealed class ContractorExpiredException(string username, DateOnly endDate)
    : DomainException("SEC_CONTRACT_EXPIRED", $"El contrato CPS de '{username}' venció el {endDate:yyyy-MM-dd}. Edición bloqueada por política de seguridad.", 403);

public sealed class TerritorialAccessDeniedException(string role, string territorialCode)
    : DomainException("SEC_TERRITORIAL_FORBIDDEN", $"El rol '{role}' no tiene alcance autorizado sobre la Territorial '{territorialCode}'.", 403);

public sealed class TrdValidationException(string message)
    : DomainException("TRD_VALIDATION_ERROR", message, 422);

public sealed class ExpedienteClosureBlockedException(int pendingCount)
    : DomainException("EXP_CLOSURE_BLOCKED", $"No es posible cerrar el expediente (FUID): existen {pendingCount} documento(s) sin estado 'Aprobado'.", 409);

public sealed class StorageCollisionException(string filename)
    : DomainException("STORAGE_COLLISION", $"Colisión detectada en almacenamiento institucional para '{filename}'. Se rechazó la sobrescritura.", 409);
