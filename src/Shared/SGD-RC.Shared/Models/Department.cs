namespace SGD_RC.Shared.Models;

public class Department
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int YearEstablished { get; set; }
    public string LegalReference { get; set; } = string.Empty;
    public double Length { get; set; }
    public double Area { get; set; }
}
