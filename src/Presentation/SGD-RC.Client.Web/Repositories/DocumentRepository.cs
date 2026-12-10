namespace SGD_RC.Client.Web.Repositories;

using SGD_RC.Shared.Models;
using System.Text.Json;

public interface IDocumentRepository
{
    Task<List<Document>> GetDocumentsAsync();
}

public class DocumentRepository : IDocumentRepository
{
    private readonly string _filePath = "C:\\Users\\jhonatan.moreno\\Downloads\\Landing SGDRC ESAP_v2\\src\\data\\documents.json";

    public async Task<List<Document>> GetDocumentsAsync()
    {
        if (!File.Exists(_filePath)) return new List<Document>();

        using var stream = File.OpenRead(_filePath);
        var json = await JsonSerializer.DeserializeAsync<JsonElement>(stream);
        
        var documents = new List<Document>();
        if (json.TryGetProperty("documents", out var docs))
        {
            foreach (var d in docs.EnumerateArray())
            {
                documents.Add(new Document
                {
                    Id = d.GetProperty("id").GetInt32(),
                    Name = d.GetProperty("name").GetString() ?? "",
                    Condition = d.GetProperty("condition").GetString() ?? "",
                    Version = d.GetProperty("version").GetString() ?? "",
                    Owner = d.GetProperty("owner").GetString() ?? "",
                    Date = d.GetProperty("date").GetString() ?? "",
                    Status = d.GetProperty("status").GetString() ?? "",
                    Locked = d.GetProperty("locked").GetBoolean()
                });
            }
        }
        return documents;
    }
}
