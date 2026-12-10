using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record ExpirationAlertGroupDto(
    string ToneKey,
    string Status,
    int Count,
    string Description,
    IReadOnlyList<ExpiringProgramDto> Programs);
}
