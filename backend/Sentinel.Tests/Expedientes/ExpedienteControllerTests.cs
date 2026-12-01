using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Expedientes.DTOs;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Tests.Expedientes;

public class ExpedienteControllerTests : ExpedientesTestBase
{
    [Fact]
    public async Task Obtener_devuelve_200_con_empresa_producto_y_generadoEn()
    {
        await using var db = await CrearBaseAsync();

        var producto = await SembrarProductoAsync(
            db,
            "Paracetamol 500 mg",
            EstadoVencimiento.Vigente,
            numero: "RS-001",
            fechaEmision: Hoy,
            fechaVencimiento: Hoy.AddMonths(60));

        var controller = CrearExpedienteController(db);

        var result = await controller.Obtener(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ExpedienteDto>(ok.Value);

        Assert.Equal("Farmacia Demo", dto.Empresa.Nombre);
        Assert.Equal(producto.ProductoId, dto.Producto.ProductoId);
        Assert.Equal("Paracetamol 500 mg", dto.Producto.Nombre);
        Assert.Equal("Medicamento", dto.Producto.Categoria.Nombre);
        Assert.NotNull(dto.Registro);
        Assert.Equal("Vigente", dto.Registro!.Estado);
        Assert.Equal("REG-MED", dto.Registro!.TipoDocumento!.Codigo);
        Assert.Null(dto.Checklist);
        Assert.True(dto.GeneradoEn > DateTime.UtcNow.AddMinutes(-1));
    }

    [Fact]
    public async Task Obtener_incluye_checklist_en_tramite()
    {
        await using var db = await CrearBaseAsync();
        var (producto, registro) = await SembrarProductoConRegistroAsync(db);

        registro.Estado = EstadoVencimiento.EnTramite;

        db.ChecklistRequisitos.Add(new ChecklistRequisito
        {
            ChecklistRequisitoId = Guid.NewGuid(),
            EmpresaId = EmpresaId,
            RequisitoId = CatalogoIds.Requisitos.SolicitudArsa,
            TipoTramiteId = CatalogoIds.TiposTramite.AltaProducto,
            ProductoId = producto.ProductoId,
            Estado = EstadoRequisito.Pendiente,
            Orden = 1
        });

        await db.SaveChangesAsync(default);

        var controller = CrearExpedienteController(db);

        var result = await controller.Obtener(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ExpedienteDto>(ok.Value);

        Assert.NotNull(dto.Registro);
        Assert.Equal("EnTramite", dto.Registro!.Estado);
        Assert.True(dto.Registro.TieneChecklist);

        Assert.NotNull(dto.Checklist);
        Assert.Equal("Registro", dto.Checklist!.Origen);
        Assert.Equal(registro.RegistroSanitarioId, dto.Checklist.OrigenId);
        Assert.Equal("REG-MED", dto.Checklist.TipoDocumento.Codigo);
        Assert.Single(dto.Checklist.Requisitos);
        Assert.Equal(1, dto.Checklist.Avance.Total);
        Assert.True(dto.Checklist.Bloqueo.Bloqueado);
        Assert.Contains(
            dto.Checklist.Bloqueo.Faltantes,
            f => f.Codigo == "LIC-DROG");
    }

    [Fact]
    public async Task Obtener_sin_registro_devuelve_200_con_registro_null()
    {
        await using var db = await CrearBaseAsync();

        var producto = ProductoMedicamento();
        db.Productos.Add(producto);
        await db.SaveChangesAsync(default);

        var controller = CrearExpedienteController(db);

        var result = await controller.Obtener(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ExpedienteDto>(ok.Value);

        Assert.Null(dto.Registro);
        Assert.Null(dto.Checklist);
    }

    [Fact]
    public async Task Obtener_registro_dado_de_baja_no_lo_incluye()
    {
        await using var db = await CrearBaseAsync();
        var (producto, registro) = await SembrarProductoConRegistroAsync(db);

        registro.DadoDeBaja = true;
        await db.SaveChangesAsync(default);

        var controller = CrearExpedienteController(db);

        var result = await controller.Obtener(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ExpedienteDto>(ok.Value);

        Assert.Null(dto.Registro);
        Assert.Null(dto.Checklist);
    }

    [Fact]
    public async Task Obtener_producto_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var controller = CrearExpedienteController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.Obtener(Guid.NewGuid(), default));
    }

    [Fact]
    public async Task Obtener_producto_de_otra_empresa_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var producto = await SembrarProductoAsync(
            db,
            "Ajeno",
            EstadoVencimiento.Vigente,
            numero: "RS-999",
            fechaEmision: Hoy,
            fechaVencimiento: Hoy.AddMonths(60),
            empresaId: Guid.NewGuid());

        var controller = CrearExpedienteController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.Obtener(producto.ProductoId, default));
    }

    [Fact]
    public async Task Obtener_producto_dado_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var producto = await SembrarProductoAsync(
            db,
            "Baja",
            EstadoVencimiento.Vigente,
            numero: "RS-001",
            fechaEmision: Hoy,
            fechaVencimiento: Hoy.AddMonths(60),
            dadoDeBaja: true);

        var controller = CrearExpedienteController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.Obtener(producto.ProductoId, default));
    }
}
