namespace SGD_RC.Client.Web.Repositories;

using SGD_RC.Shared.Models;
using System.Text.Json;

public interface IProgramRepository
{
    Task<List<Program>> GetProgramsAsync();
}

public class ProgramRepository : IProgramRepository
{
    private readonly string _filePath = "C:\\Users\\jhonatan.moreno\\Downloads\\Landing SGDRC ESAP_v2\\src\\data\\programs.json";

    public async Task<List<Program>> GetProgramsAsync()
    {
        if (!File.Exists(_filePath)) return new List<Program>();

        using var stream = File.OpenRead(_filePath);
        var json = await JsonSerializer.DeserializeAsync<JsonElement>(stream);
        
        var programs = new List<Program>();
        if (json.TryGetProperty("programs", out var programsArray))
        {
            foreach (var item in programsArray.EnumerateArray())
            {
                programs.Add(new Program
                {
                    Snies = item.GetProperty("snies").GetString() ?? "",
                    Name = item.GetProperty("name").GetString() ?? "",
                    Level = item.GetProperty("level").GetString() ?? "",
                    Mode = item.GetProperty("mode").GetString() ?? "",
                    Region = item.GetProperty("region").GetString() ?? "",
                    Progress = item.GetProperty("progress").GetInt32(),
                    Status = item.GetProperty("status").GetString() ?? "",
                    Resolution = item.GetProperty("resolution").GetString() ?? "",
                    ResolutionDate = item.GetProperty("resolutionDate").GetString() ?? "",
                    Credits = item.GetProperty("credits").GetInt32(),
                    Duration = item.GetProperty("duration").GetInt32(),
                    Title = item.GetProperty("title").GetString() ?? "",
                    City = item.GetProperty("city").GetString() ?? "",
                    Admission = item.GetProperty("admission").GetString() ?? "",
                    Accredited = item.GetProperty("accredited").GetString() ?? "",
                    NextEvaluation = item.GetProperty("nextEvaluation").GetString() ?? "",
                    Created = item.GetProperty("created").GetString() ?? "",
                    Area = item.GetProperty("area").GetString() ?? ""
                });
            }
        }
        return programs;
    }
}
