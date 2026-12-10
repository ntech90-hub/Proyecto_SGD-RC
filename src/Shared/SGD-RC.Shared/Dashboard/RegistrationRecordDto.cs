using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record RegistrationRecordDto(
    string Snies,
    string Name,
    string ProcessType,
    string Region,
    int CurrentStageIndex,
    int[] FactorProgress);
}
