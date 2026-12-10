namespace SGD_RC.Client.Web.Repositories;

using SGD_RC.Shared.Models;
using System.Text.Json;

public interface IDepartmentRepository
{
    Task<List<Department>> GetDepartmentsAsync();
}

public class DepartmentRepository : IDepartmentRepository
{
    private readonly string _filePath = "C:\\Users\\jhonatan.moreno\\Downloads\\Landing SGDRC ESAP_v2\\src\\data\\colombia-departments.json";

    public async Task<List<Department>> GetDepartmentsAsync()
    {
        if (!File.Exists(_filePath)) return new List<Department>();

        using var stream = File.OpenRead(_filePath);
        var json = await JsonSerializer.DeserializeAsync<JsonElement>(stream);
        
        var departments = new List<Department>();
        if (json.TryGetProperty("features", out var features))
        {
            foreach (var feature in features.EnumerateArray())
            {
                var props = feature.GetProperty("properties");
                departments.Add(new Department
                {
                    Id = feature.GetProperty("id").GetInt32(),
                    Code = props.GetProperty("DPTO_CCDGO").GetString() ?? "",
                    Name = props.GetProperty("DPTO_CNMBR").GetString() ?? "",
                    YearEstablished = props.TryGetProperty("DPTO_NANO", out var year) ? year.GetInt32() : 0,
                    LegalReference = props.TryGetProperty("DPTO_CACTO", out var ref_str) ? ref_str.GetString() ?? "" : "",
                    Length = props.TryGetProperty("Shape_Leng", out var len) ? len.GetDouble() : 0,
                    Area = props.TryGetProperty("Shape_Area", out var area) ? area.GetDouble() : 0
                });
            }
        }
        return departments;
    }
}
