namespace Sgdrc.Shared.Contracts.Errors;

public sealed record ApiFieldError(
    string Field,
    string Code,
    string Message);

public sealed record ErrorSchema(
    string Type,
    string Title,
    int Status,
    string Detail,
    string ErrorCode,
    string TraceId,
    DateTime TimestampUtc,
    IReadOnlyList<ApiFieldError>? Errors = null);
