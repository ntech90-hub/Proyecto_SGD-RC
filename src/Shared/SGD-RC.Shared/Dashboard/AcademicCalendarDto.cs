using System.Collections.Generic;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record AcademicCalendarDto(
        string Title,
        string Subtitle,
        string BadgeLabel,
        MudBlazor.Color BadgeTone,
        IReadOnlyList<CalendarEventDto> Events);
}
