using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Features.Productos.DTOs;
using Sentinel.Domain.Enums;
using Sentinel.Tests.Productos;

namespace Sentinel.Tests.RegistrosSanitarios;

public class RegistroBajaTests : ProductosTestBase
{
    [Fact]
    public async Task DarDeBaja_registro_devuelve_204_y_reinicia_el_registro()
    {
        await using var db = await CrearBaseAsync();
        var (producto, registro) = await SembrarProductoConRegistroAsync(db);

        // Poner el registro en un estado emitido antes de reiniciarlo.
        registro.NumeroRegistro = "RS-001";
        registro.FechaEmision = Hoy;
        registro.FechaVencimiento = Hoy.AddMonths(60);
        registro.Estado = EstadoVencimiento.Vigente;
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.DarDeBaja(producto.ProductoId, default);

        Assert.IsType<NoContentResult>(result);

        var guardado = await db.RegistrosSanitarios
            .IgnoreQueryFilters()
            .SingleAsync(r => r.RegistroSanitarioId == registro.RegistroSanitarioId);

        Assert.False(guardado.DadoDeBaja);
        Assert.Equal(EstadoVencimiento.NoVerificado, guardado.Estado);
        Assert.Null(guardado.NumeroRegistro);
        Assert.Null(guardado.FechaEmision);
        Assert.Null(guardado.FechaVencimiento);
    }

    [Fact]
    public async Task DarDeBaja_registro_no_da_de_baja_el_producto()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var registros = CrearRegistrosController(db);
        await registros.DarDeBaja(producto.ProductoId, default);

        var productoGuardado = await db.Productos
            .IgnoreQueryFilters()
            .SingleAsync(p => p.ProductoId == producto.ProductoId);

        Assert.False(productoGuardado.DadoDeBaja);

        var productos = CrearProductosController(db);
        var result = await productos.Listar(new ProductoListadoQuery(), default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var pagina = Assert.IsType<ProductoPaginaDto>(ok.Value);

        Assert.Equal(1, pagina.Total);
        Assert.NotNull(pagina.Items[0].Registro);
        Assert.Equal("NoVerificado", pagina.Items[0].Registro!.Estado);
    }

    [Fact]
    public async Task DarDeBaja_registro_vuelve_a_NoVerificado_en_el_detalle()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var registros = CrearRegistrosController(db);
        await registros.DarDeBaja(producto.ProductoId, default);

        var productos = CrearProductosController(db);
        var result = await productos.Obtener(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<ProductoDto>(ok.Value);

        Assert.NotNull(dto.Registro);
        Assert.Equal("NoVerificado", dto.Registro!.Estado);
        Assert.True(dto.Registro.RequiereVerificacion);
    }

    [Fact]
    public async Task DarDeBaja_registro_producto_sin_registro_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var producto = ProductoMedicamento();
        db.Productos.Add(producto);
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.DarDeBaja(producto.ProductoId, default);

        var notFound = Assert.IsType<ObjectResult>(result);
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact]
    public async Task DarDeBaja_registro_producto_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var controller = CrearRegistrosController(db);

        var result = await controller.DarDeBaja(Guid.NewGuid(), default);

        var notFound = Assert.IsType<ObjectResult>(result);
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact]
    public async Task DarDeBaja_registro_dos_veces_es_idempotente()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var controller = CrearRegistrosController(db);

        Assert.IsType<NoContentResult>(
            await controller.DarDeBaja(producto.ProductoId, default));

        // Ya está en NoVerificado: reiniciar de nuevo no da error ni cambia nada visible.
        Assert.IsType<NoContentResult>(
            await controller.DarDeBaja(producto.ProductoId, default));
    }
}
