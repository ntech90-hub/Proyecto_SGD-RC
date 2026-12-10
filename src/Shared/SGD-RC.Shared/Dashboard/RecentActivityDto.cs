using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record RecentActivityDto(
    string Action,
    string Item,
    string User,
    string Timestamp,
    string IpAddress,
    string Tone);
}
