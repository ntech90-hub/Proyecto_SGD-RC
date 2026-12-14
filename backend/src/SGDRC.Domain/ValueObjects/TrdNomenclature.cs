using System.Text.RegularExpressions;
using SGDRC.Domain.Exceptions;

namespace SGDRC.Domain.ValueObjects;

/// <summary>
/// Nomenclatura oficial ESAP basada en el Manual EI-MA-001:
/// {CodTerr}_{SNIES}_{Serie}_{SubserieSinPunto}_{TipoDoc}_{Anio}_v{Mayor}.{Menor}.{ext}
/// </summary>
public sealed record TrdNomenclature
{
    private static readonly Regex SafeCodeRegex = new(@"^[A-Z0-9]{2,16}$", RegexOptions.Compiled);

    /// <summary>
    /// Obtiene o establece el valor de TerritorialCode.
    /// </summary>
    public string TerritorialCode { get; }
    /// <summary>
    /// Obtiene o establece el valor de SniesCode.
    /// </summary>
    public string SniesCode { get; }
    /// <summary>
    /// Obtiene o establece el valor de SeriesCode.
    /// </summary>
    public string SeriesCode { get; }
    /// <summary>
    /// Obtiene o establece el valor de SubseriesCompact.
    /// </summary>
    public string SubseriesCompact { get; }
    /// <summary>
    /// Obtiene o establece el valor de DocumentTypeAcronym.
    /// </summary>
    public string DocumentTypeAcronym { get; }
    /// <summary>
    /// Obtiene o establece el valor de Year.
    /// </summary>
    public int Year { get; }
    /// <summary>
    /// Obtiene o establece el valor de MajorVersion.
    /// </summary>
    public int MajorVersion { get; }
    /// <summary>
    /// Obtiene o establece el valor de MinorVersion.
    /// </summary>
    public int MinorVersion { get; }
    /// <summary>
    /// Obtiene o establece el valor de Extension.
    /// </summary>
    public string Extension { get; }

    private TrdNomenclature(
        string territorialCode,
        string sniesCode,
        string seriesCode,
        string subseriesCompact,
        string documentTypeAcronym,
        int year,
        int majorVersion,
        int minorVersion,
        string extension)
    {
        TerritorialCode = territorialCode;
        SniesCode = sniesCode;
        SeriesCode = seriesCode;
        SubseriesCompact = subseriesCompact;
        DocumentTypeAcronym = documentTypeAcronym;
        Year = year;
        MajorVersion = majorVersion;
        MinorVersion = minorVersion;
        Extension = extension;
    }
    /// <summary>
    /// Ejecuta la operación asociada con Create.
    /// </summary>
    public static TrdNomenclature Create(
        string territorialCode,
        string sniesCode,
        string seriesCode,
        string subseriesCode,
        string documentTypeAcronym,
        int year,
        int majorVersion,
        int minorVersion,
        string extension)
    {
        var terr = territorialCode.Trim().PadLeft(2, '0').ToUpperInvariant();
        var snies = sniesCode.Trim().ToUpperInvariant();
        var serie = seriesCode.Trim().ToUpperInvariant();
        var sub = subseriesCode.Trim().Replace(".", string.Empty).ToUpperInvariant();
        var tipo = documentTypeAcronym.Trim().ToUpperInvariant();
        var ext = extension.Trim().TrimStart('.').ToLowerInvariant();

        if (!SafeCodeRegex.IsMatch(terr) || !SafeCodeRegex.IsMatch(snies) || !SafeCodeRegex.IsMatch(tipo))
            throw new TrdValidationException("Los códigos de Territorial, SNIES o Tipo Documental contienen caracteres no permitidos.");

        if (year < 2000 || year > 2100)
            throw new TrdValidationException("El año documental debe estar entre 2000 y 2100.");

        if (majorVersion < 0 || minorVersion < 0)
            throw new TrdValidationException("La versión mayor y menor no pueden ser negativas.");

        return new TrdNomenclature(terr, snies, serie, sub, tipo, year, majorVersion, minorVersion, ext);
    }

    /// <summary>
    /// Obtiene o establece el valor de OfficialFilename.
    /// </summary>
    public string OfficialFilename =>
        $"{TerritorialCode}_{SniesCode}_{SeriesCode}_{SubseriesCompact}_{DocumentTypeAcronym}_{Year}_v{MajorVersion}.{MinorVersion}.{Extension}";
    public string BuildRelativeFolder(string territorialNameSlug) =>
        Path.Combine($"{TerritorialCode}_{territorialNameSlug}", SniesCode, $"{SeriesCode}_{SubseriesCompact}");
}
