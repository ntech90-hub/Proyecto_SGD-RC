using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record AccreditationProgramDto(
    string Snies,
    string Name,
    string Level,
    string Mode,
    string Status,
    string Resolution,
    string LastResolutionDate,
    string Term,
    string ExpirationDate,
    string SacesStatus,
    string ImprovementPlan,
    int Progress);
}
