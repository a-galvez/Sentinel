namespace Sentinel.Application.Features.Alertas;

public class AlertasResponse
{
    public DateOnly FechaReferencia { get; set; }
    public int Total { get; set; }
    public IReadOnlyList<AlertaDto> Vencidos { get; set; } = [];
    public IReadOnlyList<AlertaDto> Hasta30Dias { get; set; } = [];
    public IReadOnlyList<AlertaDto> De31A60Dias { get; set; } = [];
    public IReadOnlyList<AlertaDto> De61A90Dias { get; set; } = [];
}
