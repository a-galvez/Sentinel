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
using Sentinel.Application.Features.LicenciasSanitarias.Listar;
using Sentinel.Application.Features.LicenciasSanitarias.RegistrarEmision;
using Sentinel.Application.Features.LicenciasSanitarias.Verificar;
using Sentinel.Application.Features.TiposDocumento;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;

namespace Sentinel.API.Controllers.Licencias;

[ApiController]
[Authorize]
[Route("api/v1")]
public sealed class LicenciasController(
    IEstablecimientoRepository establecimientos,
    ILicenciaRepository licencias,
    IChecklistRepository checklists,
    IDocumentoRepository documentos,
    IUsuarioRepository usuarios,
    IEvaluaDependencias dependencias,
    ICurrentTenant tenant,
    IUnitOfWork unitOfWork,
    IClock clock,
    IValidator<ListarLicenciasRequest> listarValidator,
    IValidator<RegistrarEmisionLicenciaRequest> emisionValidator,
    IValidator<VerificarLicenciaRequest> verificarValidator) : ControllerBase
{
    private const string MensajeNoEncontrado = "El establecimiento no existe o no tiene licencia sanitaria.";

    [HttpGet("licencias")]
    [ProducesResponseType(typeof(PaginaDto<LicenciaListadoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<PaginaDto<LicenciaListadoDto>>> Listar(
        [FromQuery] ListarLicenciasRequest request, CancellationToken ct)
    {
        await listarValidator.ValidateAndThrowAsync(request, ct);

        var hoy = clock.HoyHonduras;

        // El validator ya garantizó que el texto es un nombre válido del enum.
        EstadoVencimiento? estado = request.Estado is null
            ? null
            : Enum.Parse<EstadoVencimiento>(request.Estado);

        var total = await licencias.CountAsync(estado, hoy, ct);
        var lista = (await licencias.GetPagedAsync(estado, hoy, request.Pagina, request.TamanoPagina, ct))
            .ToList();

        // Solo lo que necesita la página, sin consultas N+1.
        var establecimientosPorId = (await establecimientos.GetByIdsAsync(
                lista.Select(l => l.EstablecimientoId).Distinct().ToList(), ct))
            .ToDictionary(e => e.EstablecimientoId);

        var tiposDocumento = (await documentos.ObtenerTiposDocumentoAsync(
                lista.Select(l => l.TipoDocumentoId!.Value).Distinct().ToList(), ct))
            .ToDictionary(t => t.TipoDocumentoId);

        var conChecklist = await checklists.LicenciaIdsConChecklistAsync(
            lista.Select(l => l.LicenciaSanitariaId).ToList(), ct);

        var items = lista
            .Select(l => l.ToListadoDto(
                establecimientosPorId[l.EstablecimientoId],
                tiposDocumento[l.TipoDocumentoId!.Value],
                conChecklist.Contains(l.LicenciaSanitariaId),
                hoy))
            .ToList();

        return Ok(new PaginaDto<LicenciaListadoDto>
        {
            Pagina = request.Pagina,
            TamanoPagina = request.TamanoPagina,
            Total = total,
            Items = items
        });
    }

    [HttpGet("establecimientos/{establecimientoId:guid}/licencia")]
    [ProducesResponseType(typeof(LicenciaSanitariaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LicenciaSanitariaDto>> Obtener(
        Guid establecimientoId, CancellationToken ct)
    {
        await ExigirEstablecimientoAsync(establecimientoId, ct);

        var licencia = await licencias.ObtenerPorEstablecimientoAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is not { } tipoDocumentoId)
            throw new NotFoundException(MensajeNoEncontrado);

        var tipoDocumento = await ObtenerTipoDocumentoAsync(tipoDocumentoId, ct);
        var tieneChecklist = await checklists.ExisteParaLicenciaAsync(licencia.LicenciaSanitariaId, ct);

        return Ok(licencia.ToDto(tipoDocumento, tieneChecklist, clock.HoyHonduras));
    }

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

        var obligatorios = await documentos.ObligatoriosDeDocumentoAsync(
            tipoDocumentoId,
            CatalogoIds.TiposTramite.AltaEstablecimiento,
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
            Requisitos = ChecklistMapper.Requisitos(filas, responsables, obligatorios)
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
        await ExigirEstablecimientoAsync(establecimientoId, ct);

        var licencia = await licencias.ObtenerPorEstablecimientoParaModificarAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is not { } tipoDocumentoId)
            throw new NotFoundException(MensajeNoEncontrado);

        var tipoDocumento = await ObtenerTipoDocumentoAsync(tipoDocumentoId, ct);

        // Aplica desde NoVerificado o EnTramite, y también sirve para corregir datos.
        var fechaEmision = request.FechaEmision!.Value;
        var fechaVencimiento = fechaEmision.AddMonths(tipoDocumento.VigenciaMeses);

        licencia.NumeroLicencia = request.Numero.Trim();
        licencia.FechaEmision = fechaEmision;
        licencia.FechaVencimiento = fechaVencimiento;
        licencia.Estado = EstadoVencimientoCalculator.Calcular(fechaVencimiento, clock.HoyHonduras);

        await unitOfWork.SaveChangesAsync(ct);

        var tieneChecklist = await checklists.ExisteParaLicenciaAsync(licencia.LicenciaSanitariaId, ct);

        return Ok(licencia.ToDto(tipoDocumento, tieneChecklist, clock.HoyHonduras));
    }

    [HttpDelete("establecimientos/{establecimientoId:guid}/licencia")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DarDeBaja(Guid establecimientoId, CancellationToken ct)
    {
        await ExigirEstablecimientoAsync(establecimientoId, ct);

        var licencia = await licencias.ObtenerPorEstablecimientoParaModificarAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is null)
            throw new NotFoundException(MensajeNoEncontrado);

        // Reinicio: en lugar de ocultar la licencia, se devuelve a su estado inicial
        // para que el usuario pueda volver a indicar si ya la tiene. El establecimiento
        // no se da de baja.
        licencia.DadoDeBaja = false;
        licencia.Estado = EstadoVencimiento.NoVerificado;
        licencia.NumeroLicencia = null;
        licencia.FechaEmision = null;
        licencia.FechaVencimiento = null;

        await checklists.EliminarDeLicenciaAsync(licencia.LicenciaSanitariaId, ct);

        await unitOfWork.SaveChangesAsync(ct);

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
    {
        await ExigirEstablecimientoAsync(establecimientoId, ct);

        var licencia = await licencias.ObtenerPorEstablecimientoParaModificarAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is not { } tipoDocumentoId)
            throw new NotFoundException(MensajeNoEncontrado);

        if (licencia.Estado != EstadoVencimiento.NoVerificado || licencia.FechaVencimiento is not null)
            throw new ConflictException(message: "La licencia ya fue verificada.");

        // Orden del contrato: 404 → 409 → 400.
        await verificarValidator.ValidateAndThrowAsync(request, ct);

        var tipoDocumento = await ObtenerTipoDocumentoAsync(tipoDocumentoId, ct);
        var hoy = clock.HoyHonduras;

        if (request.TieneDocumento == true)
        {
            var fechaEmision = request.FechaEmision!.Value;
            var fechaVencimiento = fechaEmision.AddMonths(tipoDocumento.VigenciaMeses);

            licencia.NumeroLicencia = request.Numero!.Trim();
            licencia.FechaEmision = fechaEmision;
            licencia.FechaVencimiento = fechaVencimiento;
            licencia.Estado = EstadoVencimientoCalculator.Calcular(fechaVencimiento, hoy);
        }
        else
        {
            licencia.Estado = EstadoVencimiento.EnTramite;

            if (!await checklists.ExisteParaLicenciaAsync(licencia.LicenciaSanitariaId, ct))
            {
                const int tramite = CatalogoIds.TiposTramite.AltaEstablecimiento;
                var requisitos = await documentos.RequisitosDeDocumentoAsync(tipoDocumentoId, tramite, ct);
                var ordenes = await documentos.OrdenesDeDocumentoAsync(tipoDocumentoId, tramite, ct);

                foreach (var requisitoId in requisitos)
                {
                    checklists.Agregar(new ChecklistRequisito
                    {
                        ChecklistRequisitoId = Guid.NewGuid(),
                        EmpresaId = licencia.EmpresaId,
                        RequisitoId = requisitoId,
                        TipoTramiteId = tramite,
                        LicenciaSanitariaId = licencia.LicenciaSanitariaId,
                        Estado = EstadoRequisito.Pendiente,
                        Orden = ordenes.GetValueOrDefault(requisitoId)
                    });
                }
            }
        }

        await unitOfWork.SaveChangesAsync(ct); // licencia + checklist

        var tieneChecklist = await checklists.ExisteParaLicenciaAsync(licencia.LicenciaSanitariaId, ct);

        return Ok(licencia.ToDto(tipoDocumento, tieneChecklist, hoy));
    }

    // El filtro global excluye otra empresa y lo dado de baja → 404.
    private async Task ExigirEstablecimientoAsync(Guid establecimientoId, CancellationToken ct)
    {
        if (await establecimientos.ObtenerAsync(establecimientoId, ct) is null)
            throw new NotFoundException(MensajeNoEncontrado);
    }

    private async Task<TipoDocumento> ObtenerTipoDocumentoAsync(int tipoDocumentoId, CancellationToken ct)
        => await documentos.ObtenerTipoDocumentoAsync(tipoDocumentoId, ct)
            ?? throw new InvalidOperationException(
                $"La licencia apunta a un tipo de documento inexistente ({tipoDocumentoId}).");
}
