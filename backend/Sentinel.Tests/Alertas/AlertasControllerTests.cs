using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Features.Alertas;
using Sentinel.Domain.Constantes;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Tests.Alertas;

public class AlertasControllerTests : AlertasTestBase
{
    private const int TipoDocumentoEstablecimiento =
        CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento;

    private async Task<AlertasResponse> ListarAsync(AppDbContext db)
    {
        var action = await CrearAlertasController(db).Listar(default);

        var ok = Assert.IsType<OkObjectResult>(action.Result);
        return Assert.IsType<AlertasResponse>(ok.Value);
    }

    [Fact]
    public async Task Listar_agrupa_por_rango_y_ordena_por_vencimiento()
    {
        await using var db = await CrearBaseAsync();

        var productoA = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, productoA.ProductoId, Hoy.AddDays(-22));

        var productoB = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, productoB.ProductoId, Hoy.AddDays(79));

        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia, nombre: "Farmacia Central");
        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId, TipoDocumentoEstablecimiento,
            fechaEmision: Hoy.AddYears(-1), fechaVencimiento: Hoy.AddDays(17));

        var resultado = await ListarAsync(db);

        Assert.Equal(Hoy, resultado.FechaReferencia);
        Assert.Equal(3, resultado.Total);

        var vencido = Assert.Single(resultado.Vencidos);
        Assert.Equal(-22, vencido.DiasParaVencer);
        Assert.Equal("Producto", vencido.Tipo);
        Assert.Equal("Vencido", vencido.Estado);

        var hasta30 = Assert.Single(resultado.Hasta30Dias);
        Assert.Equal("Licencia", hasta30.Tipo);
        Assert.Equal("Farmacia Central", hasta30.Nombre);

        Assert.Empty(resultado.De31A60Dias);

        var de61a90 = Assert.Single(resultado.De61A90Dias);
        Assert.Equal(79, de61a90.DiasParaVencer);
    }

    [Fact]
    public async Task Listar_excluye_bajas_otra_empresa_y_no_emitidos()
    {
        await using var db = await CrearBaseAsync();

        var valido = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, valido.ProductoId, Hoy.AddDays(10));

        var bajaRegistro = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, bajaRegistro.ProductoId, Hoy.AddDays(10), dadoDeBaja: true);

        var bajaProducto = await SembrarProductoAsync(db, dadoDeBaja: true);
        await SembrarRegistroAsync(db, bajaProducto.ProductoId, Hoy.AddDays(10));

        var vigente = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, vigente.ProductoId, Hoy.AddDays(120));

        var sinEmitir = await SembrarProductoAsync(db);
        await SembrarRegistroAsync(db, sinEmitir.ProductoId, null);

        var ajena = await SembrarProductoAsync(db, empresaId: Guid.NewGuid());
        await SembrarRegistroAsync(
            db, ajena.ProductoId, Hoy.AddDays(5), empresaId: ajena.EmpresaId);

        var resultado = await ListarAsync(db);

        Assert.Equal(1, resultado.Total);
        Assert.Equal(Hoy.AddDays(10), Assert.Single(resultado.Hasta30Dias).FechaVencimiento);
        Assert.Empty(resultado.Vencidos);
        Assert.Empty(resultado.De61A90Dias);
    }

    [Fact]
    public async Task Listar_sin_alertas_devuelve_grupos_vacios()
    {
        await using var db = await CrearBaseAsync();

        var resultado = await ListarAsync(db);

        Assert.Equal(0, resultado.Total);
        Assert.Empty(resultado.Vencidos);
        Assert.Empty(resultado.Hasta30Dias);
        Assert.Empty(resultado.De31A60Dias);
        Assert.Empty(resultado.De61A90Dias);
    }
}
