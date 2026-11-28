using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Common;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.Checklists.Mappers;
using Sentinel.Application.Features.LicenciasSanitarias;
using Sentinel.Application.Features.LicenciasSanitarias.DarDeBaja;
using Sentinel.Application.Features.LicenciasSanitarias.Listar;
using Sentinel.Application.Features.LicenciasSanitarias.Obtener;
using Sentinel.Application.Features.LicenciasSanitarias.RegistrarEmision;
using Sentinel.Application.Features.LicenciasSanitarias.Verificar;
using Sentinel.Application.Features.TiposDocumento;

namespace Sentinel.API.Controllers.Licencias;

[ApiController]
[Authorize]
[Route("api/v1")]
public sealed class LicenciasController(
    ListarLicencias listar,
    IValidator<ListarLicenciasRequest> listarValidator,
    ObtenerLicencia obtener,
    RegistrarEmisionLicencia registrarEmision,
    IValidator<RegistrarEmisionLicenciaRequest> emisionValidator,
    DarDeBajaLicencia darDeBaja,
    VerificarLicencia verificar,
    IEstablecimientoRepository establecimientos,
    ILicenciaRepository licencias,
    IChecklistRepository checklists,
    IDocumentoRepository documentos,
    IEvaluaDependencias dependencias,
    IUsuarioRepository usuarios,
    ICurrentTenant tenant) : ControllerBase
{
    [HttpGet("licencias")]
    [ProducesResponseType(typeof(PaginaDto<LicenciaListadoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<PaginaDto<LicenciaListadoDto>>> Listar(
        [FromQuery] ListarLicenciasRequest request, CancellationToken ct)
    {
        await listarValidator.ValidateAndThrowAsync(request, ct);
        return Ok(await listar.ManejarAsync(request, ct));
    }

    [HttpGet("establecimientos/{establecimientoId:guid}/licencia")]
    [ProducesResponseType(typeof(LicenciaSanitariaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LicenciaSanitariaDto>> Obtener(
        Guid establecimientoId, CancellationToken ct)
        => Ok(await obtener.ManejarAsync(establecimientoId, ct));

    [HttpGet("establecimientos/{establecimientoId:guid}/licencia/checklist")]
    [ProducesResponseType(typeof(ChecklistDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ChecklistDto>> ObtenerChecklist(
        Guid establecimientoId, CancellationToken ct)
    {
        _ = await establecimientos.ObtenerAsync(establecimientoId, ct)
            ?? throw new NotFoundException("Establecimiento no encontrado.");

        var licencia = await licencias.ObtenerPorEstablecimientoAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is not { } tipoDocumentoId)
            throw new NotFoundException("El establecimiento no existe o no tiene licencia sanitaria.");

        var filas = await checklists.FilasDeLicenciaAsync(licencia.LicenciaSanitariaId, ct);
        if (filas.Count == 0)
            throw new NotFoundException("La licencia sanitaria del establecimiento no tiene checklist.");

        var tipoDocumento = await documentos.ObtenerTipoDocumentoAsync(tipoDocumentoId, ct)
            ?? throw new InvalidOperationException(
                $"La licencia apunta a un tipo de documento inexistente ({tipoDocumentoId}).");

        var responsables = await usuarios.NombresPorIdsAsync(
            filas
                .Where(f => f.Fila.ResponsableUsuarioId is not null)
                .Select(f => f.Fila.ResponsableUsuarioId!.Value)
                .Distinct(),
            ct);

        var faltantes = await ChecklistMapper.FaltantesAsync(
            await dependencias.SinCumplirAsync(tipoDocumentoId, tenant.EmpresaId, ct),
            documentos,
            ct);

        return Ok(new ChecklistDto
        {
            Origen = "Licencia",
            OrigenId = licencia.LicenciaSanitariaId,
            TipoDocumento = tipoDocumento.ToResumenDto(),
            Avance = ChecklistMapper.Avance(filas),
            Bloqueo = new BloqueoDto
            {
                Bloqueado = faltantes.Count > 0,
                Faltantes = faltantes
            },
            Requisitos = ChecklistMapper.Requisitos(filas, responsables)
        });
    }

    [HttpPatch("establecimientos/{establecimientoId:guid}/licencia")]
    [ProducesResponseType(typeof(LicenciaSanitariaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LicenciaSanitariaDto>> RegistrarEmision(
        Guid establecimientoId,
        [FromBody] RegistrarEmisionLicenciaRequest request,
        CancellationToken ct)
    {
        await emisionValidator.ValidateAndThrowAsync(request, ct);
        return Ok(await registrarEmision.ManejarAsync(establecimientoId, request, ct));
    }

    [HttpDelete("establecimientos/{establecimientoId:guid}/licencia")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DarDeBaja(Guid establecimientoId, CancellationToken ct)
    {
        await darDeBaja.ManejarAsync(establecimientoId, ct);
        return NoContent();
    }

    [HttpPost("establecimientos/{establecimientoId:guid}/licencia/verificacion")]
    [ProducesResponseType(typeof(LicenciaSanitariaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<LicenciaSanitariaDto>> Verificar(
        Guid establecimientoId,
        [FromBody] VerificarLicenciaRequest request,
        CancellationToken ct)
        => Ok(await verificar.ManejarAsync(establecimientoId, request, ct));
}
