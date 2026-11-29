namespace Sentinel.Application.Features.Dashboard.DTOs;

public sealed class DashboardResumenDto
{
    public DateOnly FechaReferencia { get; set; }
    public TotalesPorEstadoDto Productos { get; set; } = new();
    public TotalesPorEstadoDto Licencias { get; set; } = new();
}

public sealed class TotalesPorEstadoDto
{
    public int NoVerificado { get; set; }
    public int EnTramite { get; set; }
    public int Vigente { get; set; }
    public int PorVencer { get; set; }
    public int Vencido { get; set; }
}
