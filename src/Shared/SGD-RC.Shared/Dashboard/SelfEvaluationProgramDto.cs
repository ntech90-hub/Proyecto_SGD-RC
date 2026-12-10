using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Shared.Dashboard
{
    public sealed record SelfEvaluationProgramDto(
    string Snies,
    string Name,
    string Process,
    string NextProcess,
    string[] StagePeriods,
    string LastSelfEvaluation,
    int CurrentStageIndex);
}
