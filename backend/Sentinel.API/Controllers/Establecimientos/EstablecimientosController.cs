using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Common;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Catalogos.TipoEstablecimiento;
using Sentinel.Application.Features.Establecimientos;
using Sentinel.Application.Features.Establecimientos.Crear;
using Sentinel.Application.Features.Establecimientos.Listar;
using Sentinel.Application.Features.LicenciasSanitarias;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;

namespace Sentinel.API.Controllers.Establecimientos;

[ApiController]
[Authorize]
[Route("api/v1/establecimientos")]
public sealed class EstablecimientosController(
    IEstablecimientoRepository establecimientos,
    ILicenciaRepository licencias,
    IChecklistRepository checklists,
    IDocumentoRepository documentos,
    ICatalogoRepository catalogos,
    IMotorRequisitos motor,
    ICurrentTenant tenant,
    IUnitOfWork unitOfWork,
    IClock clock,
    IValidator<CrearEstablecimientoRequest> crearValidator,
    IValidator<ListarEstablecimientosRequest> listarValidator) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(typeof(EstablecimientoCreadoDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<EstablecimientoCreadoDto>> Crear(
        [FromBody] CrearEstablecimientoRequest request, CancellationToken ct)
    {
        await crearValidator.ValidateAndThrowAsync(request, ct);

        // El tipo debe existir en el catálogo (global, sin filtro de empresa).
        var tipo = (await catalogos.TiposEstablecimientoAsync(ct))
            .FirstOrDefault(t => t.TipoEstablecimientoId == request.TipoEstablecimientoId)
            ?? throw new ValidationException(new[]
            {
                new ValidationFailure("tipoEstablecimientoId", "El tipo de establecimiento no existe.")
            });

        var establecimiento = new Establecimiento
        {
            EstablecimientoId = Guid.NewGuid(),
            EmpresaId = tenant.EmpresaId,
            TipoEstablecimientoId = tipo.TipoEstablecimientoId,
            Nombre = request.Nombre.Trim(),
            Ubicacion = request.Ubicacion.Trim()
        };
        establecimientos.Agregar(establecimiento);

        var dto = new EstablecimientoDto
        {
            EstablecimientoId = establecimiento.EstablecimientoId,
            Nombre = establecimiento.Nombre,
            Ubicacion = establecimiento.Ubicacion,
            Tipo = new TipoEstablecimientoDto { Id = tipo.TipoEstablecimientoId, Nombre = tipo.Nombre }
        };

        // Si ninguna regla aplica, se guarda sin licencia ni checklist (H11).
        var tipoDocumentoId = await motor.ElegirDocumentoParaEstablecimientoAsync(establecimiento, ct);
        if (tipoDocumentoId is { } documentoId)
        {
            var tipoDocumento = await documentos.ObtenerTipoDocumentoAsync(documentoId, ct)
                ?? throw new InvalidOperationException($"La regla apunta a un tipo de documento inexistente ({documentoId}).");

            var licencia = new LicenciaSanitaria
            {
                LicenciaSanitariaId = Guid.NewGuid(),
                EstablecimientoId = establecimiento.EstablecimientoId,
                EmpresaId = tenant.EmpresaId,
                TipoDocumentoId = documentoId,
                Estado = EstadoVencimiento.NoVerificado
            };
            licencias.Agregar(licencia);

            dto.Licencia = licencia.ToDto(tipoDocumento, tieneChecklist: false, clock.HoyHonduras);
        }

        await unitOfWork.SaveChangesAsync(ct); // establecimiento + licencia

        var response = new EstablecimientoCreadoDto
        {
            Establecimiento = dto,
            Mensaje = tipoDocumentoId is null
                ? "No existe una regla que aplique a este establecimiento. Se guardó sin licencia sanitaria ni checklist."
                : null
        };

        return Created($"/api/v1/establecimientos/{dto.EstablecimientoId}", response);
    }

    [HttpGet]
    [ProducesResponseType(typeof(PaginaDto<EstablecimientoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<PaginaDto<EstablecimientoDto>>> Listar(
        [FromQuery] ListarEstablecimientosRequest request, CancellationToken ct)
    {
        await listarValidator.ValidateAndThrowAsync(request, ct);

        var hoy = clock.HoyHonduras;
        var total = await establecimientos.CountAsync(ct);
        var lista = (await establecimientos.GetPagedAsync(request.Pagina, request.TamanoPagina, ct))
            .ToList();

        // Solo las licencias de la página, sin consultas N+1.
        var licenciasDePagina = (await licencias.GetByEstablecimientosAsync(
                lista.Select(e => e.EstablecimientoId).ToList(), ct))
            .Where(l => l.TipoDocumentoId is not null)
            .ToList();
        var licenciasPorEstablecimiento = licenciasDePagina.ToLookup(l => l.EstablecimientoId);

        var tiposDocumento = (await documentos.ObtenerTiposDocumentoAsync(
                licenciasDePagina.Select(l => l.TipoDocumentoId!.Value).Distinct().ToList(), ct))
            .ToDictionary(t => t.TipoDocumentoId);

        var conChecklist = await checklists.LicenciaIdsConChecklistAsync(
            licenciasDePagina.Select(l => l.LicenciaSanitariaId).ToList(), ct);

        var nombresDeTipo = (await catalogos.TiposEstablecimientoAsync(ct))
            .ToDictionary(t => t.TipoEstablecimientoId, t => t.Nombre);

        var items = lista
            .Select(e => new EstablecimientoDto
            {
                EstablecimientoId = e.EstablecimientoId,
                Nombre = e.Nombre,
                Ubicacion = e.Ubicacion,
                Tipo = new TipoEstablecimientoDto
                {
                    Id = e.TipoEstablecimientoId,
                    Nombre = nombresDeTipo.GetValueOrDefault(e.TipoEstablecimientoId, string.Empty)
                },
                Licencia = licenciasPorEstablecimiento[e.EstablecimientoId].FirstOrDefault() is { } licencia
                    && tiposDocumento.TryGetValue(licencia.TipoDocumentoId!.Value, out var tipo)
                        ? licencia.ToDto(tipo, conChecklist.Contains(licencia.LicenciaSanitariaId), hoy)
                        : null
            })
            .ToList();

        return Ok(new PaginaDto<EstablecimientoDto>
        {
            Pagina = request.Pagina,
            TamanoPagina = request.TamanoPagina,
            Total = total,
            Items = items
        });
    }

    [HttpGet("{establecimientoId:guid}")]
    [ProducesResponseType(typeof(EstablecimientoDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EstablecimientoDto>> Obtener(
        Guid establecimientoId, CancellationToken ct)
    {
        // El filtro global excluye otra empresa y lo dado de baja → 404.
        var establecimiento = await establecimientos.ObtenerAsync(establecimientoId, ct)
            ?? throw new NotFoundException("Establecimiento no encontrado.");

        var nombreDeTipo = (await catalogos.TiposEstablecimientoAsync(ct))
            .FirstOrDefault(t => t.TipoEstablecimientoId == establecimiento.TipoEstablecimientoId)?.Nombre
            ?? string.Empty;

        var dto = new EstablecimientoDto
        {
            EstablecimientoId = establecimiento.EstablecimientoId,
            Nombre = establecimiento.Nombre,
            Ubicacion = establecimiento.Ubicacion,
            Tipo = new TipoEstablecimientoDto
            {
                Id = establecimiento.TipoEstablecimientoId,
                Nombre = nombreDeTipo
            }
        };

        var licencia = await licencias.ObtenerPorEstablecimientoAsync(establecimientoId, ct);
        if (licencia?.TipoDocumentoId is not { } tipoDocumentoId)
            return Ok(dto);

        var tipoDocumento = await documentos.ObtenerTipoDocumentoAsync(tipoDocumentoId, ct);
        if (tipoDocumento is null)
            return Ok(dto);

        var tieneChecklist = await checklists.ExisteParaLicenciaAsync(licencia.LicenciaSanitariaId, ct);
        dto.Licencia = licencia.ToDto(tipoDocumento, tieneChecklist, clock.HoyHonduras);

        return Ok(dto);
    }

    [HttpDelete("{establecimientoId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DarDeBaja(Guid establecimientoId, CancellationToken ct)
    {
        var establecimiento = await establecimientos.ObtenerParaModificarAsync(establecimientoId, ct)
            ?? throw new NotFoundException("Establecimiento no encontrado.");

        establecimiento.DadoDeBaja = true;

        // La licencia se da de baja junto con el establecimiento.
        var licencia = await licencias.ObtenerPorEstablecimientoParaModificarAsync(establecimientoId, ct);
        if (licencia is not null)
            licencia.DadoDeBaja = true;

        await unitOfWork.SaveChangesAsync(ct); // todo o nada

        return NoContent();
    }
}
