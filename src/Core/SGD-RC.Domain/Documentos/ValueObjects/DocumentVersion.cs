using SGD_RC.Domain.Common;

namespace SGD_RC.Domain.Documentos.ValueObjects;

public sealed record DocumentVersion(int Major, int Minor)
{
    public static DocumentVersion InitialDraft => new(0, 1);
    public DocumentVersion NextMinor() => new(Major, Minor + 1);
    public DocumentVersion PromoteToMajor() => new(Major + 1, 0);
    public override string ToString() => $"v{Major}.{Minor}";
}
