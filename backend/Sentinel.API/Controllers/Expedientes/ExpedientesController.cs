using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.Checklists.Mappers;
using Sentinel.Application.Features.Expedientes.DTOs;
using Sentinel.Application.Features.Productos.DTOs;
using Sentinel.Application.Features.Productos.Mappers;
using Sentinel.Application.Features.TiposDocumento;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;

namespace Sentinel.API.Controllers.Expedientes;

[ApiController]
[Authorize]
[Tags("Expediente")]
[Route("api/v1/productos/{productoId:guid}/expediente")]
public sealed class ExpedientesController(
    IProductoRepository productos,
    IRegistroSanitarioRepository registros,
    IChecklistRepository checklists,
    IDocumentoRepository documentos,
    ICatalogoRepository catalogos,
    IEmpresaRepository empresas,
    IUsuarioRepository usuarios,
    IEvaluaDependencias dependencias,
    ICurrentTenant tenant,
    IClock clock) : ControllerBase
{
    private const string ProductoNoEncontrado = "Producto no encontrado.";

    [HttpGet]
    [ProducesResponseType(typeof(ExpedienteDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ExpedienteDto>> Obtener(
        Guid productoId,
        CancellationToken ct)
    {
        // El filtro global excluye productos de otra empresa y dados de baja → 404.
        var producto = await productos.ObtenerAsync(productoId, ct)
            ?? throw new NotFoundException(ProductoNoEncontrado);

        var empresa = await empresas.ObtenerAsync(tenant.EmpresaId, ct)
            ?? throw new NotFoundException("Empresa no encontrada.");

        var categoria = (await catalogos.CategoriasProductoAsync(ct))
            .Single(c => c.CategoriaProductoId == producto.CategoriaProductoId);

        // Un registro dado de baja o inexistente no aparece: el contrato admite null.
        var registro = await registros.ObtenerPorProductoAsync(productoId, ct);

        var tieneChecklist = registro is not null
            && await checklists.ExisteParaProductoAsync(productoId, ct);

        RegistroSanitarioDto? registroDto = registro is null
            ? null
            : await ProductoMapper.RegistroAsync(
                registro, tieneChecklist, documentos, clock, ct);

        ChecklistDto? checklistDto = registro is not null && tieneChecklist
            ? await ObtenerChecklistAsync(registro, ct)
            : null;

        return Ok(new ExpedienteDto
        {
            GeneradoEn = clock.UtcAhora,
            Empresa = new EmpresaExpedienteDto { Nombre = empresa.Nombre },
            Producto = new ProductoExpedienteDto
            {
                ProductoId = producto.ProductoId,
                Nombre = producto.Nombre,
                Categoria = new CategoriaProductoDto
                {
                    Id = categoria.CategoriaProductoId,
                    Nombre = categoria.Nombre
                }
            },
            Registro = registroDto,
            Checklist = checklistDto
        });
    }

    // Mismo contrato y armado que GET /productos/{productoId}/registro/checklist.
    private async Task<ChecklistDto> ObtenerChecklistAsync(
        RegistroSanitario registro,
        CancellationToken ct)
    {
        var tipoDocumentoId = registro.TipoDocumentoId
            ?? throw new InvalidOperationException(
                $"El registro no tiene tipo de documento asociado ({registro.RegistroSanitarioId}).");

        var filas = await checklists.FilasDeProductoAsync(registro.ProductoId, ct);

        var tipoDocumento = await documentos.ObtenerTipoDocumentoAsync(tipoDocumentoId, ct)
            ?? throw new InvalidOperationException(
                $"El registro apunta a un tipo de documento inexistente ({tipoDocumentoId}).");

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
            CatalogoIds.TiposTramite.AltaProducto,
            ct);

        return new ChecklistDto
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
            Requisitos = ChecklistMapper.Requisitos(filas, responsables, obligatorios)
        };
    }
}
