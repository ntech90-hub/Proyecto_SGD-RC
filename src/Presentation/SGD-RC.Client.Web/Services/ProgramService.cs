namespace SGD_RC.Client.Web.Services;

using SGD_RC.Shared.Models;
using SGD_RC.Client.Web.Repositories;

public interface IProgramService
{
    Task<List<Program>> GetProgramsAsync();
}

public class ProgramService : IProgramService
{
    private readonly IProgramRepository _repository;

    public ProgramService(IProgramRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<Program>> GetProgramsAsync()
    {
        // Add sorting or filtering logic here as needed
        return await _repository.GetProgramsAsync();
    }
}
