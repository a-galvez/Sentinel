namespace Sentinel.Application.Features.Establecimientos.Listar;

public class ListarEstablecimientosRequest
{
    public int Pagina { get; set; } = 1;
    public int TamanoPagina { get; set; } = 20;

    // Búsqueda por nombre o ubicación. Vacío = sin filtro.
    public string? Q { get; set; }

    // Estado de la licencia sanitaria (NoVerificado | EnTramite | Vigente | PorVencer | Vencido).
    public string? Estado { get; set; }
}
