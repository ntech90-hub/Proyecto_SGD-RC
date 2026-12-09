namespace Sgdrc.Shared.Contracts.Errors;

public sealed class ApiClientException : Exception
{
    public ErrorSchema Error { get; }

    public ApiClientException(ErrorSchema error)
        : base(error.Detail)
    {
        Error = error;
    }
}
