namespace SGD_RC.Client.Web.Services;

using SGD_RC.Shared.Models;
using SGD_RC.Client.Web.Repositories;

public interface IDepartmentService
{
    Task<List<Department>> GetDepartmentsAsync();
}

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _repository;

    public DepartmentService(IDepartmentRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<Department>> GetDepartmentsAsync()
    {
        // Additional business logic can be added here (filtering, sorting, etc.)
        return await _repository.GetDepartmentsAsync();
    }
}
