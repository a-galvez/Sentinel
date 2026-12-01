using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Common;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Establecimientos;
using Sentinel.Application.Features.Establecimientos.Listar;
using Sentinel.Application.Features.LicenciasSanitarias;
using Sentinel.Application.Features.LicenciasSanitarias.Listar;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Tests.Licencias;

public class DarDeBajaLicenciaTests : LicenciasTestBase
{
    private const int TipoDocumentoEstablecimiento =
        CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento;

    private async Task<IActionResult> DarDeBajaAsync(AppDbContext db, Guid establecimientoId)
    {
        var controller = DarDeBajaLicenciaController(db);
        return await controller.DarDeBaja(establecimientoId, default);
    }

    [Fact]
    public async Task DarDeBaja_reinicia_la_licencia_a_NoVerificado()
    {
        await using var db = await CrearBaseAsync();
        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia);
        var licencia = await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId, TipoDocumentoEstablecimiento,
            fechaEmision: Hoy, fechaVencimiento: Hoy.AddYears(1));
        await SembrarChecklistAsync(db, licencia.LicenciaSanitariaId);

        var result = await DarDeBajaAsync(db, establecimiento.EstablecimientoId);

        Assert.IsType<NoContentResult>(result);

        var licenciaGuardada = await db.Licencias.IgnoreQueryFilters()
            .SingleAsync(l => l.LicenciaSanitariaId == licencia.LicenciaSanitariaId);
        var establecimientoGuardado = await db.Establecimientos.IgnoreQueryFilters()
            .SingleAsync(e => e.EstablecimientoId == establecimiento.EstablecimientoId);

        Assert.False(licenciaGuardada.DadoDeBaja);
        Assert.Equal(EstadoVencimiento.NoVerificado, licenciaGuardada.Estado);
        Assert.Null(licenciaGuardada.NumeroLicencia);
        Assert.Null(licenciaGuardada.FechaEmision);
        Assert.Null(licenciaGuardada.FechaVencimiento);
        Assert.False(establecimientoGuardado.DadoDeBaja);
        Assert.Equal(0, await db.ChecklistRequisitos
            .CountAsync(c => c.LicenciaSanitariaId == licencia.LicenciaSanitariaId));
    }

    [Fact]
    public async Task DarDeBaja_la_licencia_vuelve_a_NoVerificado_en_los_endpoints()
    {
        await using var db = await CrearBaseAsync();
        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia);
        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId, TipoDocumentoEstablecimiento,
            fechaEmision: Hoy, fechaVencimiento: Hoy.AddYears(1));

        await DarDeBajaAsync(db, establecimiento.EstablecimientoId);

        var obtenerEstablecimiento = ObtenerController(db);
        var accionObtener = await obtenerEstablecimiento.Obtener(
            establecimiento.EstablecimientoId, default);
        var okObtener = Assert.IsType<OkObjectResult>(accionObtener.Result);
        var licencia = Assert.IsType<EstablecimientoDto>(okObtener.Value).Licencia;
        Assert.NotNull(licencia);
        Assert.Equal("NoVerificado", licencia.Estado);
        Assert.True(licencia.RequiereVerificacion);

        var obtenerLicencia = ObtenerLicenciaController(db);
        var accionLicencia = await obtenerLicencia.Obtener(
            establecimiento.EstablecimientoId, default);
        var okLicencia = Assert.IsType<OkObjectResult>(accionLicencia.Result);
        Assert.Equal("NoVerificado", Assert.IsType<LicenciaSanitariaDto>(okLicencia.Value).Estado);
    }

    [Fact]
    public async Task DarDeBaja_404_cuando_no_hay_establecimiento_o_licencia()
    {
        await using var db = await CrearBaseAsync();

        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, Guid.NewGuid()));

        var ajena = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia, empresaId: Guid.NewGuid());
        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, ajena.EstablecimientoId));

        var baja = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia, dadoDeBaja: true);
        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, baja.EstablecimientoId));

        var botica = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Botica);
        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, botica.EstablecimientoId));

        var sinTipo = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia);
        var licenciaSinTipo = await SembrarLicenciaAsync(
            db, sinTipo.EstablecimientoId, TipoDocumentoEstablecimiento);
        licenciaSinTipo.TipoDocumentoId = null;
        await db.SaveChangesAsync();
        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, sinTipo.EstablecimientoId));

        var conLicenciaBaja = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia);
        await SembrarLicenciaAsync(
            db, conLicenciaBaja.EstablecimientoId, TipoDocumentoEstablecimiento, dadoDeBaja: true);
        await Assert.ThrowsAsync<NotFoundException>(
            () => DarDeBajaAsync(db, conLicenciaBaja.EstablecimientoId));
    }

    [Fact]
    public async Task DarDeBaja_dos_veces_es_idempotente()
    {
        await using var db = await CrearBaseAsync();
        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Farmacia);
        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId, TipoDocumentoEstablecimiento,
            fechaEmision: Hoy, fechaVencimiento: Hoy.AddYears(1));

        Assert.IsType<NoContentResult>(
            await DarDeBajaAsync(db, establecimiento.EstablecimientoId));

        // Ya está en NoVerificado: reiniciar de nuevo no da error ni cambia nada visible.
        Assert.IsType<NoContentResult>(
            await DarDeBajaAsync(db, establecimiento.EstablecimientoId));
    }
}
