using SGD_RC.Domain.Common;

namespace SGD_RC.Domain.Documentos.ValueObjects;


public sealed record Sha256Hash(string Value)
{
    public static Result<Sha256Hash> Create(string hash)
    {
        if (string.IsNullOrWhiteSpace(hash) || hash.Length != 64)
            return Result.Failure<Sha256Hash>(Error.Validation("Doc.InvalidHash", "El hash SHA-256 debe tener 64 caracteres hexadecimales."));
        return Result.Success(new Sha256Hash(hash.ToLowerInvariant()));
    }
}