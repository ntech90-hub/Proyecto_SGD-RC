using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record ExpiringProgramDto(
     string Name,
     string Territory,
     string ExpirationDate,
     int DaysRemaining);
}
