namespace SGD_RC.Shared.Dashboard
{
    public enum DashboardViewType
    {
        Registro,
        Acreditacion,
        Autoevaluacion
    }

    public sealed record DashboardKpiItem(
        string Value,
        string Label,
        string Note,
        string icon,
        MudBlazor.Color Tone,
        string ActionKey);
}
