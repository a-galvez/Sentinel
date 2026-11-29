namespace Sentinel.Application.Features.Alertas;

public class AlertaDto
{
    public string Tipo { get; set; } = string.Empty;
    public Guid? ProductoId { get; set; }
    public Guid? EstablecimientoId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Numero { get; set; } = string.Empty;
    public DateOnly FechaVencimiento { get; set; }
    public int DiasParaVencer { get; set; }
    public string Estado { get; set; } = string.Empty;
}
