using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Alertas;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Enums;

namespace Sentinel.API.Controllers.Alertas;

[ApiController]
[Authorize]
[Tags("Alertas")]
[Route("api/v1/alertas")]
public sealed class AlertasController(
    IRegistroSanitarioRepository registros,
    ILicenciaRepository licencias,
    IClock clock) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(AlertasResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AlertasResponse>> Listar(CancellationToken ct)
    {
        var hoy = clock.HoyHonduras;

        var registrosPorVencer = await registros.VencimientosAsync(hoy, ct);
        var licenciasPorVencer = await licencias.VencimientosAsync(hoy, ct);

        var alertas = registrosPorVencer.Select(r => r.ToAlerta(hoy))
            .Concat(licenciasPorVencer.Select(l => l.ToAlerta(hoy)))
            .ToList();

        var porGrupo = alertas
            .GroupBy(a => GrupoAlertaCalculator.Calcular(a.DiasParaVencer))
            .ToDictionary(g => g.Key, g => g.ToList());

        return Ok(new AlertasResponse
        {
            FechaReferencia = hoy,
            Total = alertas.Count,
            Vencidos = Ordenar(porGrupo, GrupoAlerta.Vencidos, descendente: true),
            Hasta30Dias = Ordenar(porGrupo, GrupoAlerta.Hasta30Dias),
            De31A60Dias = Ordenar(porGrupo, GrupoAlerta.De31A60Dias),
            De61A90Dias = Ordenar(porGrupo, GrupoAlerta.De61A90Dias)
        });
    }

    // "El más cercano primero": en vencidos el más cercano es el vencimiento más reciente.
    private static IReadOnlyList<AlertaDto> Ordenar(
        Dictionary<GrupoAlerta, List<AlertaDto>> porGrupo, GrupoAlerta grupo, bool descendente = false)
    {
        if (!porGrupo.TryGetValue(grupo, out var items))
            return [];

        return descendente
            ? items.OrderByDescending(a => a.FechaVencimiento).ToList()
            : items.OrderBy(a => a.FechaVencimiento).ToList();
    }
}
