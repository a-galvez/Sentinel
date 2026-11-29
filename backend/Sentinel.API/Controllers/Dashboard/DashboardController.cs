using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Dashboard.DTOs;
using Sentinel.Domain.Enums;

namespace Sentinel.API.Controllers.Dashboard;

[ApiController]
[Authorize]
[Tags("Dashboard")]
[Route("api/v1/dashboard")]
public sealed class DashboardController(
    IProductoRepository productos,
    ILicenciaRepository licencias,
    IClock clock) : ControllerBase
{
    [HttpGet("resumen")]
    [ProducesResponseType(typeof(DashboardResumenDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<DashboardResumenDto>> Resumen(CancellationToken ct)
    {
        var hoy = clock.HoyHonduras;

        return Ok(new DashboardResumenDto
        {
            FechaReferencia = hoy,
            Productos = CrearTotales(await productos.ContarPorEstadoAsync(hoy, ct)),
            Licencias = CrearTotales(await licencias.ContarPorEstadoAsync(hoy, ct))
        });
    }

    private static TotalesPorEstadoDto CrearTotales(
        Dictionary<EstadoVencimiento, int> totales)
        => new()
        {
            NoVerificado = totales.GetValueOrDefault(EstadoVencimiento.NoVerificado),
            EnTramite = totales.GetValueOrDefault(EstadoVencimiento.EnTramite),
            Vigente = totales.GetValueOrDefault(EstadoVencimiento.Vigente),
            PorVencer = totales.GetValueOrDefault(EstadoVencimiento.PorVencer),
            Vencido = totales.GetValueOrDefault(EstadoVencimiento.Vencido)
        };
}
