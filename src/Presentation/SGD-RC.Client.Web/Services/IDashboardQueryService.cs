using SGD_RC.Shared.Dashboard;

namespace SGD_RC.Client.Web.Services;

public interface IDashboardQueryService
{
    IReadOnlyList<string> GetTerritories();
    IReadOnlyList<DashboardKpiItem> GetKpis(DashboardViewType view, string region);
    IReadOnlyList<TerritorialProgressItem> GetTerritorialProgress();
    IReadOnlyList<QualityFactorItem> GetQualityFactors();
    IReadOnlyList<RegistrationRecordDto> GetRegistrationRecords();
    IReadOnlyList<RecentActivityDto> GetRecentActivities(int take = 4);
    IReadOnlyList<AccreditationProgramDto> GetAccreditationPrograms();
    IReadOnlyList<SelfEvaluationProgramDto> GetSelfEvaluationPrograms();
    AcademicCalendarDto GetCalendar(DashboardViewType view);
    IReadOnlyList<ExpirationAlertGroupDto> GetExpirationAlerts();
}