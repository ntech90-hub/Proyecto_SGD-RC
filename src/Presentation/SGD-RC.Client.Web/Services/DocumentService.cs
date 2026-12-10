namespace SGD_RC.Client.Web.Services;

using SGD_RC.Shared.Models;
using SGD_RC.Client.Web.Repositories;

public interface IDocumentService
{
    Task<List<Document>> GetDocumentsAsync();
}

public class DocumentService : IDocumentService
{
    private readonly IDocumentRepository _repository;

    public DocumentService(IDocumentRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<Document>> GetDocumentsAsync()
    {
        return await _repository.GetDocumentsAsync();
    }
}
