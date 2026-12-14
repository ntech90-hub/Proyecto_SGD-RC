using System.Security.Claims;
using SGDRC.Application.Abstractions;

namespace SGDRC.Api.Security;
/// <summary>
/// Representa la entidad o concepto de HttpCurrentUserContext utilizado por la aplicación.
/// </summary>
public sealed class HttpCurrentUserContext(IHttpContextAccessor accessor) : ICurrentUserContext
{
    private ClaimsPrincipal? Principal => accessor.HttpContext?.User;

    /// <summary>
    /// Obtiene o establece el valor de UserId.
    /// </summary>
    public Guid UserId =>
        Guid.TryParse(Principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var id)
            ? id
            : Username switch
            {
                "laura.gomez" => Guid.Parse("11111111-1111-1111-1111-111111111102"),
                "ana.martinez" => Guid.Parse("11111111-1111-1111-1111-111111111103"),
                "julian.mendez" => Guid.Parse("11111111-1111-1111-1111-111111111104"),
                "mario.rodriguez" => Guid.Parse("11111111-1111-1111-1111-111111111105"),
                "andres.perez" => Guid.Parse("11111111-1111-1111-1111-111111111106"),
                _ => Guid.Parse("11111111-1111-1111-1111-111111111101")
            };

    /// <summary>
    /// Obtiene o establece el valor de Username.
    /// </summary>
    public string Username =>
        Principal?.FindFirstValue("preferred_username")
        ?? accessor.HttpContext?.Request.Headers["X-ESAP-User"].FirstOrDefault()
        ?? "ricardo.grzon";

    /// <summary>
    /// Obtiene o establece el valor de FullName.
    /// </summary>
    public string FullName =>
        Principal?.FindFirstValue(ClaimTypes.Name)
        ?? Username switch
        {
            "laura.gomez" => "Laura Gómez Rodríguez",
            "ana.martinez" => "Ana Martínez López",
            "julian.mendez" => "Julián Méndez Rincón",
            "mario.rodriguez" => "Mario Rodríguez Peña",
            "andres.perez" => "Andrés Pérez Silva",
            "admin.ti" => "Soporte Plataforma TI",
            _ => "Ricardo Grzon Bello"
        };

    /// <summary>
    /// Obtiene o establece el valor de RoleCode.
    /// </summary>
    public string RoleCode =>
        Principal?.FindFirstValue("esap_role_code")
        ?? accessor.HttpContext?.Request.Headers["X-ESAP-Role"].FirstOrDefault()
        ?? "ADMIN_DOCUMENTAL";

    /// <summary>
    /// Obtiene o establece el valor de RoleName.
    /// </summary>
    public string RoleName => RoleCode switch
    {
        "DOCENTE_CONTRATISTA" => "Docente / Contratista",
        "COORDINADOR_TERRITORIAL" => "Coordinador Territorial",
        "LIDER_ENTORNOS_VIRTUALES" => "Líder Entornos Virtuales",
        "ADMIN_TI" => "Administrador TI",
        _ => "Administrador Documental"
    };

    /// <summary>
    /// Obtiene o establece el valor de TerritorialId.
    /// </summary>
    public short? TerritorialId =>
        short.TryParse(Principal?.FindFirstValue("esap_territorial_id"), out var tid)
            ? tid
            : RoleCode == "COORDINADOR_TERRITORIAL" ? (short)2 : (short)1;

    /// <summary>
    /// Obtiene o establece el valor de TerritorialCode.
    /// </summary>
    public string? TerritorialCode =>
        Principal?.FindFirstValue("esap_territorial_code")
        ?? (TerritorialId == 2 ? "02" : "01");

    /// <summary>
    /// Obtiene o establece el valor de IpAddress.
    /// </summary>
    public string IpAddress =>
        accessor.HttpContext?.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1";

    /// <summary>
    /// Obtiene o establece el valor de HasNationalScope.
    /// </summary>
    public bool HasNationalScope =>
        RoleCode is "ADMIN_DOCUMENTAL" or "ADMIN_TI" or "LIDER_ENTORNOS_VIRTUALES";

    /// <summary>
    /// Obtiene o establece el valor de IsContractor.
    /// </summary>
    public bool IsContractor => RoleCode == "DOCENTE_CONTRATISTA";
}
