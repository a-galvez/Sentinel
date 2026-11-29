using Microsoft.AspNetCore.Mvc;
using Sentinel.API.Controllers.Dashboard;
using Sentinel.Application.Features.Dashboard.DTOs;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Builders;
using Sentinel.Tests.Helpers;
using Sentinel.Tests.Productos;

namespace Sentinel.Tests.Dashboard;

public class DashboardControllerTests : ProductosTestBase
{
    private DashboardController CrearController(AppDbContext db)
        => new(
            new ProductoRepository(db),
            new LicenciaRepository(db),
            new RelojFijo(Hoy));

    [Fact]
    public async Task Resumen_cuenta_por_estado_solo_documentos_activos_de_la_empresa()
    {
        await using var db = await CrearBaseAsync();

        // Productos: uno por estado.
        await SembrarProductoAsync(db, "No verificado", EstadoVencimiento.NoVerificado);
        await SembrarProductoAsync(db, "En trámite", EstadoVencimiento.EnTramite);
        await SembrarProductoAsync(db, "Vigente", EstadoVencimiento.Vigente,
            numero: "RS-1", fechaEmision: Hoy, fechaVencimiento: Hoy.AddDays(91));
        await SembrarProductoAsync(db, "Por vencer", EstadoVencimiento.PorVencer,
            numero: "RS-2", fechaEmision: Hoy, fechaVencimiento: Hoy.AddDays(30));
        await SembrarProductoAsync(db, "Vencido", EstadoVencimiento.Vencido,
            numero: "RS-3", fechaEmision: Hoy.AddYears(-1), fechaVencimiento: Hoy.AddDays(-1));

        // No cuentan: sin registro, producto de baja, otra empresa.
        db.Productos.Add(ProductoBuilder.Crear(EmpresaId, nombre: "Sin registro"));
        await SembrarProductoAsync(db, "Producto de baja", EstadoVencimiento.NoVerificado,
            dadoDeBaja: true);
        await SembrarProductoAsync(db, "Producto ajeno", EstadoVencimiento.NoVerificado,
            empresaId: Guid.NewGuid());
        await db.SaveChangesAsync(default);

        // Licencias: una por estado.
        await SembrarLicenciaAsync(db, EstadoVencimiento.NoVerificado);
        await SembrarLicenciaAsync(db, EstadoVencimiento.EnTramite);
        await SembrarLicenciaAsync(db, EstadoVencimiento.Vigente, Hoy.AddDays(91));
        await SembrarLicenciaAsync(db, EstadoVencimiento.PorVencer, Hoy.AddDays(30));
        await SembrarLicenciaAsync(db, EstadoVencimiento.Vencido, Hoy.AddDays(-1));

        // No cuentan: sin tipo de documento, de baja, establecimiento de baja, otra empresa.
        await SembrarLicenciaAsync(db, EstadoVencimiento.NoVerificado, sinTipoDocumento: true);
        await SembrarLicenciaAsync(db, EstadoVencimiento.NoVerificado, dadoDeBaja: true);
        await SembrarLicenciaAsync(db, EstadoVencimiento.NoVerificado,
            establecimientoDadoDeBaja: true);
        await SembrarLicenciaAsync(db, EstadoVencimiento.NoVerificado,
            empresaId: Guid.NewGuid());

        var action = await CrearController(db).Resumen(default);

        var ok = Assert.IsType<OkObjectResult>(action.Result);
        var resumen = Assert.IsType<DashboardResumenDto>(ok.Value);

        Assert.Equal(Hoy, resumen.FechaReferencia);
        AssertTotales(resumen.Productos, 1, 1, 1, 1, 1);
        AssertTotales(resumen.Licencias, 1, 1, 1, 1, 1);
    }

    [Fact]
    public async Task Resumen_sin_documentos_devuelve_todos_los_totales_en_cero()
    {
        await using var db = await CrearBaseAsync();

        var action = await CrearController(db).Resumen(default);

        var ok = Assert.IsType<OkObjectResult>(action.Result);
        var resumen = Assert.IsType<DashboardResumenDto>(ok.Value);

        Assert.Equal(Hoy, resumen.FechaReferencia);
        AssertTotales(resumen.Productos, 0, 0, 0, 0, 0);
        AssertTotales(resumen.Licencias, 0, 0, 0, 0, 0);
    }

    private async Task SembrarLicenciaAsync(
        AppDbContext db,
        EstadoVencimiento estado,
        DateOnly? fechaVencimiento = null,
        bool dadoDeBaja = false,
        bool establecimientoDadoDeBaja = false,
        bool sinTipoDocumento = false,
        Guid? empresaId = null)
    {
        var empresa = empresaId ?? EmpresaId;
        var establecimiento = EstablecimientoBuilder.Crear(empresa);
        establecimiento.DadoDeBaja = establecimientoDadoDeBaja;

        db.Establecimientos.Add(establecimiento);
        db.Licencias.Add(new LicenciaSanitaria
        {
            LicenciaSanitariaId = Guid.NewGuid(),
            EstablecimientoId = establecimiento.EstablecimientoId,
            EmpresaId = empresa,
            TipoDocumentoId = sinTipoDocumento ? null : 1,
            Estado = estado,
            FechaEmision = fechaVencimiento is null ? null : Hoy,
            FechaVencimiento = fechaVencimiento,
            DadoDeBaja = dadoDeBaja
        });

        await db.SaveChangesAsync(default);
    }

    private static void AssertTotales(
        TotalesPorEstadoDto totales,
        int noVerificado,
        int enTramite,
        int vigente,
        int porVencer,
        int vencido)
    {
        Assert.Equal(noVerificado, totales.NoVerificado);
        Assert.Equal(enTramite, totales.EnTramite);
        Assert.Equal(vigente, totales.Vigente);
        Assert.Equal(porVencer, totales.PorVencer);
        Assert.Equal(vencido, totales.Vencido);
    }
}
