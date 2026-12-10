namespace SGD_RC.Shared.Dashboard
{
    public sealed record CalendarEventDto(
        string Month,
        string Day,
        string Title,
        string Detail,
        string Category,
        MudBlazor.Color Tone);
}
