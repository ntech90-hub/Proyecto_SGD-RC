namespace SGD_RC.Shared.Models;

public class Document
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Condition { get; set; } = string.Empty;
    public string Version { get; set; } = string.Empty;
    public string Owner { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public bool Locked { get; set; }
}
