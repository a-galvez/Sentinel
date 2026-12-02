using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Sentinel.API.Controllers.Productos;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.Checklists.Mappers;
using Sentinel.Application.Features.Productos.DTOs;
using Sentinel.Application.Features.Productos.Mappers;
using Sentinel.Application.Features.TiposDocumento;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;

namespace Sentinel.API.Controllers.RegistrosSanitarios;

[ApiController]
[Authorize]
[Tags("Registros sanitarios")]
[Route("api/v1/productos/{productoId:guid}/registro")]
public class RegistrosSanitariosController : ProductosApiControllerBase
{
    private readonly IProductoRepository _productos;
    private readonly IRegistroSanitarioRepository _registros;
    private readonly IDocumentoRepository _documentos;
    private readonly IChecklistRepository _checklists;
    private readonly IEvaluaDependencias _dependencias;
    private readonly IUsuarioRepository _usuarios;
    private readonly ICurrentTenant _tenant;
    private readonly IClock _clock;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<VerificarRegistroRequest> _verificarValidator;
    private readonly IValidator<EmisionRequest> _emisionValidator;

    public RegistrosSanitariosController(
        IProductoRepository productos,
        IRegistroSanitarioRepository registros,
        IDocumentoRepository documentos,
        IChecklistRepository checklists,
        IEvaluaDependencias dependencias,
        IUsuarioRepository usuarios,
        ICurrentTenant tenant,
        IClock clock,
        IUnitOfWork unitOfWork,
        IValidator<VerificarRegistroRequest> verificarValidator,
        IValidator<EmisionRequest> emisionValidator)
    {
        _productos = productos;
        _registros = registros;
        _documentos = documentos;
        _checklists = checklists;
        _dependencias = dependencias;
        _usuarios = usuarios;
        _tenant = tenant;
        _clock = clock;
        _unitOfWork = unitOfWork;
        _verificarValidator = verificarValidator;
        _emisionValidator = emisionValidator;
    }

    [HttpGet]
    public async Task<IActionResult> Obtener(
        Guid productoId,
        CancellationToken ct)
    {
        var producto = await _productos.ObtenerAsync(productoId, ct);
        if (producto is null)
            return Problema(404, "No encontrado", "Producto no encontrado.");

        var registro = await _registros.ObtenerPorProductoAsync(productoId, ct);
        if (registro is null)
        {
            return Problema(
                404,
                "No encontrado",
                "El producto no existe o no tiene registro sanitario.");
        }

        var tieneChecklist = await _checklists.ExisteParaProductoAsync(productoId, ct);

        var dto = await ProductoMapper.RegistroAsync(
            registro,
            tieneChecklist,
            _documentos,
            _clock,
            ct);

        return Ok(dto);
    }

    [HttpGet("checklist")]
    public async Task<IActionResult> ObtenerChecklist(
        Guid productoId,
        CancellationToken ct)
    {
        var producto = await _productos.ObtenerAsync(productoId, ct);
        if (producto is null)
            return Problema(404, "No encontrado", "Producto no encontrado.");

        var registro = await _registros.ObtenerPorProductoAsync(productoId, ct);
        if (registro?.TipoDocumentoId is not { } tipoDocumentoId)
        {
            return Problema(
                404,
                "No encontrado",
                "El producto no existe o no tiene registro sanitario.");
        }

        var filas = await _checklists.FilasDeProductoAsync(productoId, ct);
        if (filas.Count == 0)
        {
            return Problema(
                404,
                "No encontrado",
                "El registro sanitario del producto no tiene checklist.");
        }

        var tipoDocumento = await _documentos.ObtenerTipoDocumentoAsync(tipoDocumentoId, ct)
            ?? throw new InvalidOperationException(
                $"El registro apunta a un tipo de documento inexistente ({tipoDocumentoId}).");

        var faltantes = await ChecklistMapper.FaltantesAsync(
            await _dependencias.SinCumplirAsync(tipoDocumentoId, _tenant.EmpresaId, ct),
            _documentos,
            ct);

        var responsables = await _usuarios.NombresPorIdsAsync(
            filas
                .Where(f => f.Fila.ResponsableUsuarioId is not null)
                .Select(f => f.Fila.ResponsableUsuarioId!.Value)
                .Distinct(),
            ct);

        var obligatorios = await _documentos.ObligatoriosDeDocumentoAsync(
            tipoDocumentoId,
            CatalogoIds.TiposTramite.AltaProducto,
            ct);

        var requisitos = ChecklistMapper.Requisitos(filas, responsables, obligatorios);

        var dto = new ChecklistDto
        {
            Origen = "Registro",
            OrigenId = registro.RegistroSanitarioId,
            TipoDocumento = tipoDocumento.ToResumenDto(),
            Avance = ChecklistMapper.Avance(filas),
            Bloqueo = new BloqueoDto
            {
                Bloqueado = faltantes.Count > 0,
                Faltantes = faltantes
            },
            Requisitos = requisitos
        };

        return Ok(dto);
    }

    [HttpPost("verificacion")]
    public async Task<IActionResult> Verificar(
        Guid productoId,
        [FromBody] VerificarRegistroRequest request,
        CancellationToken ct)
    {
        var validacion = await _verificarValidator.ValidateAsync(request, ct);
        if (!validacion.IsValid)
            return ValidacionInvalida(validacion);

        var producto = await _productos.ObtenerAsync(productoId, ct);
        if (producto is null)
            return Problema(404, "No encontrado", "Producto no encontrado.");

        var registro = await _registros.ObtenerPorProductoAsync(productoId, ct);
        if (registro is null)
            return Problema(
                404,
                "No encontrado",
                "El producto no tiene registro sanitario.");

        if (registro.Estado != EstadoVencimiento.NoVerificado)
            return Problema(409, "Conflicto", "El registro ya fue verificado.");

        if (request.TieneDocumento is null)
            return Problema(
                400,
                "Datos inválidos",
                "Debe indicar si tiene el documento.");

        if (request.TieneDocumento.Value)
        {
            if (string.IsNullOrWhiteSpace(request.Numero)
                || request.FechaEmision is null)
            {
                return Problema(
                    400,
                    "Datos inválidos",
                    "El número y la fecha de emisión van juntos.");
            }

            var numero = request.Numero.Trim();

            var duplicado = await _registros.ExisteNumeroAsync(
                _tenant.EmpresaId,
                numero,
                registro.RegistroSanitarioId,
                ct);

            if (duplicado)
            {
                return Problema(
                    409,
                    "Conflicto",
                    "El número de registro ya existe en tu empresa.",
                    new Dictionary<string, string[]>
                    {
                        ["numero"] = new[]
                        {
                            "El número de registro ya existe en tu empresa."
                        }
                    });
            }

            if (registro.TipoDocumentoId is null)
            {
                return Problema(
                    400,
                    "Datos inválidos",
                    "El registro no tiene documento asignado.");
            }

            var tipoDocumento = await _documentos.ObtenerTipoDocumentoAsync(
                registro.TipoDocumentoId.Value, ct);

            if (tipoDocumento is null)
            {
                return Problema(
                    400,
                    "Datos inválidos",
                    "El documento asignado al registro no existe.");
            }

            var fechaEmision = request.FechaEmision.Value;

            var fechaVencimiento = fechaEmision.AddMonths(
                tipoDocumento.VigenciaMeses);

            registro.NumeroRegistro = numero;
            registro.FechaEmision = fechaEmision;
            registro.FechaVencimiento = fechaVencimiento;
            registro.Estado = EstadoVencimientoCalculator.Calcular(
                fechaVencimiento,
                _clock.HoyHonduras);
        }
        else
        {
            if (registro.TipoDocumentoId is null)
            {
                return Problema(
                    400,
                    "Datos inválidos",
                    "El registro no tiene documento asignado.");
            }

            registro.Estado = EstadoVencimiento.EnTramite;

            // El motor ya no crea checklist: el caso de uso lo copia desde el documento.
            if (!await _checklists.ExisteParaProductoAsync(productoId, ct))
            {
                var requisitos = await _documentos.RequisitosDeDocumentoAsync(
                    registro.TipoDocumentoId.Value,
                    CatalogoIds.TiposTramite.AltaProducto,
                    ct);

                var ordenes = await _documentos.OrdenesDeDocumentoAsync(
                    registro.TipoDocumentoId.Value,
                    CatalogoIds.TiposTramite.AltaProducto,
                    ct);

                foreach (var requisitoId in requisitos)
                {
                    _checklists.Agregar(new ChecklistRequisito
                    {
                        ChecklistRequisitoId = Guid.NewGuid(),
                        EmpresaId = _tenant.EmpresaId,
                        RequisitoId = requisitoId,
                        TipoTramiteId = CatalogoIds.TiposTramite.AltaProducto,
                        ProductoId = productoId,
                        Estado = EstadoRequisito.Pendiente,
                        Orden = ordenes.GetValueOrDefault(requisitoId)
                    });
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(ct);

        var tieneChecklist = await _checklists.ExisteParaProductoAsync(productoId, ct);

        var registroDto = await ProductoMapper.RegistroAsync(
            registro,
            tieneChecklist,
            _documentos,
            _clock,
            ct);

        return Ok(registroDto);
    }

    [HttpPatch]
    public async Task<IActionResult> RegistrarEmision(
        Guid productoId,
        [FromBody] EmisionRequest request,
        CancellationToken ct)
    {
        var validacion = await _emisionValidator.ValidateAsync(request, ct);
        if (!validacion.IsValid)
            return ValidacionInvalida(validacion);

        if (request.FechaEmision is null)
        {
            return Problema(
                400,
                "Datos inválidos",
                "La fecha de emisión es obligatoria.");
        }

        var producto = await _productos.ObtenerAsync(productoId, ct);

        if (producto is null)
            return Problema(404, "No encontrado", "Producto no encontrado.");

        var registro = await _registros.ObtenerPorProductoAsync(productoId, ct);
        if (registro is null)
        {
            return Problema(
                404,
                "No encontrado",
                "El producto no existe o no tiene registro sanitario.");
        }

        if (registro.TipoDocumentoId is null)
        {
            return Problema(
                400,
                "Datos inválidos",
                "El registro no tiene documento asignado.");
        }

        var tipoDocumento = await _documentos.ObtenerTipoDocumentoAsync(
            registro.TipoDocumentoId.Value, ct);

        if (tipoDocumento is null)
        {
            return Problema(
                400,
                "Datos inválidos",
                "El documento asignado al registro no existe.");
        }

        var numero = request.Numero.Trim();

        var duplicado = await _registros.ExisteNumeroAsync(
            _tenant.EmpresaId,
            numero,
            registro.RegistroSanitarioId,
            ct);

        if (duplicado)
        {
            return Problema(
                409,
                "Conflicto",
                "El número de registro ya existe en tu empresa.",
                new Dictionary<string, string[]>
                {
                    ["numero"] = new[]
                    {
                        "El número de registro ya existe en tu empresa."
                    }
                });
        }

        var fechaEmision = request.FechaEmision.Value;

        var fechaVencimiento = fechaEmision.AddMonths(
            tipoDocumento.VigenciaMeses);

        registro.NumeroRegistro = numero;
        registro.FechaEmision = fechaEmision;
        registro.FechaVencimiento = fechaVencimiento;
        registro.Estado = EstadoVencimientoCalculator.Calcular(
            fechaVencimiento,
            _clock.HoyHonduras);

        await _unitOfWork.SaveChangesAsync(ct);

        var tieneChecklist = await _checklists.ExisteParaProductoAsync(productoId, ct);

        var registroDto = await ProductoMapper.RegistroAsync(
            registro,
            tieneChecklist,
            _documentos,
            _clock,
            ct);

        return Ok(registroDto);
    }

    [HttpDelete]
    public async Task<IActionResult> DarDeBaja(
        Guid productoId,
        CancellationToken ct)
    {
        var producto = await _productos.ObtenerAsync(productoId, ct);
        if (producto is null)
            return Problema(404, "No encontrado", "Producto no encontrado.");

        var registro = await _registros.ObtenerPorProductoAsync(productoId, ct);
        if (registro is null)
        {
            return Problema(
                404,
                "No encontrado",
                "El producto no existe o no tiene registro sanitario.");
        }

        // Reinicio: en lugar de ocultar el registro, se devuelve a su estado inicial
        // para que el usuario pueda volver a indicar si ya lo tiene. El producto no se
        // da de baja.
        registro.DadoDeBaja = false;
        registro.Estado = EstadoVencimiento.NoVerificado;
        registro.NumeroRegistro = null;
        registro.FechaEmision = null;
        registro.FechaVencimiento = null;

        await _checklists.EliminarDeProductoAsync(productoId, ct);

        await _unitOfWork.SaveChangesAsync(ct);

        return NoContent();
    }

}
