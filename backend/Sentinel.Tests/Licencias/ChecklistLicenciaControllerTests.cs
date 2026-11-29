using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Common.Exceptions;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Tests.Builders;

namespace Sentinel.Tests.Licencias;

public class ChecklistLicenciaControllerTests : LicenciasTestBase
{
    [Fact]
    public async Task ObtenerChecklist_devuelve_200_con_requisitos_y_avance()
    {
        await using var db = await CrearBaseAsync();
        var (establecimiento, licencia) = await SembrarEstablecimientoConLicenciaAsync(db);

        SembrarChecklist(db, licencia.LicenciaSanitariaId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Cumplido),
            (CatalogoIds.Requisitos.DeclaracionJurada, 2, EstadoRequisito.Pendiente),
            (CatalogoIds.Requisitos.PagoTarifa, 3, EstadoRequisito.Pendiente));
        await db.SaveChangesAsync(default);

        var controller = ObtenerLicenciaController(db);

        var result = await controller.ObtenerChecklist(establecimiento.EstablecimientoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        Assert.Equal("Licencia", dto.Origen);
        Assert.Equal(licencia.LicenciaSanitariaId, dto.OrigenId);
        Assert.Equal("LIC-DROG", dto.TipoDocumento.Codigo);
        Assert.Equal(3, dto.Requisitos.Count);
        Assert.Equal(new[] { 1, 2, 3 }, dto.Requisitos.Select(r => r.Orden));
        Assert.Equal("Documento", dto.Requisitos[0].TipoRequisito);
        Assert.Equal("Accion", dto.Requisitos[2].TipoRequisito);
        Assert.Equal("Cumplido", dto.Requisitos[0].Estado);
        Assert.Equal(1, dto.Avance.Cumplidos);
        Assert.Equal(3, dto.Avance.Total);
        Assert.Equal(33.3, dto.Avance.Porcentaje);
        Assert.False(dto.Bloqueo.Bloqueado);
        Assert.Empty(dto.Bloqueo.Faltantes);
    }

    [Fact]
    public async Task ObtenerChecklist_resuelve_el_responsable()
    {
        await using var db = await CrearBaseAsync();
        var (establecimiento, licencia) = await SembrarEstablecimientoConLicenciaAsync(db);

        var usuario = UsuarioBuilder.Crear(EmpresaId, nombre: "María López");
        db.Usuarios.Add(usuario);

        var filas = SembrarChecklist(db, licencia.LicenciaSanitariaId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Pendiente));
        filas[0].ResponsableUsuarioId = usuario.UsuarioId;

        await db.SaveChangesAsync(default);

        var controller = ObtenerLicenciaController(db);

        var result = await controller.ObtenerChecklist(establecimiento.EstablecimientoId, default);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        var responsable = Assert.IsType<ResponsableDto>(dto.Requisitos[0].Responsable);
        Assert.Equal(usuario.UsuarioId, responsable.UsuarioId);
        Assert.Equal("María López", responsable.Nombre);
    }

    [Fact]
    public async Task ObtenerChecklist_establecimiento_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(Guid.NewGuid(), default));
    }

    [Fact]
    public async Task ObtenerChecklist_establecimiento_dado_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Drogueria, dadoDeBaja: true);

        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto);

        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(establecimiento.EstablecimientoId, default));
    }

    [Fact]
    public async Task ObtenerChecklist_establecimiento_de_otra_empresa_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var otraEmpresa = Guid.NewGuid();
        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Drogueria, empresaId: otraEmpresa);

        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, empresaId: otraEmpresa);

        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(establecimiento.EstablecimientoId, default));
    }

    [Fact]
    public async Task ObtenerChecklist_licencia_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Drogueria);

        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(establecimiento.EstablecimientoId, default));
    }

    [Fact]
    public async Task ObtenerChecklist_licencia_dada_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Drogueria);

        await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, dadoDeBaja: true);

        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(establecimiento.EstablecimientoId, default));
    }

    [Fact]
    public async Task ObtenerChecklist_sin_checklist_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var (establecimiento, _) = await SembrarEstablecimientoConLicenciaAsync(db);

        var controller = ObtenerLicenciaController(db);

        await Assert.ThrowsAsync<NotFoundException>(
            () => controller.ObtenerChecklist(establecimiento.EstablecimientoId, default));
    }

    private async Task<(Establecimiento Establecimiento, LicenciaSanitaria Licencia)>
        SembrarEstablecimientoConLicenciaAsync(AppDbContext db)
    {
        var establecimiento = await SembrarEstablecimientoAsync(
            db, CatalogoIds.TiposEstablecimiento.Drogueria);

        var licencia = await SembrarLicenciaAsync(
            db, establecimiento.EstablecimientoId,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto);

        return (establecimiento, licencia);
    }

    private List<ChecklistRequisito> SembrarChecklist(
        AppDbContext db,
        Guid licenciaId,
        params (int RequisitoId, int Orden, EstadoRequisito Estado)[] filas)
    {
        var creadas = new List<ChecklistRequisito>();

        foreach (var (requisitoId, orden, estado) in filas)
        {
            var fila = new ChecklistRequisito
            {
                ChecklistRequisitoId = Guid.NewGuid(),
                EmpresaId = EmpresaId,
                RequisitoId = requisitoId,
                TipoTramiteId = CatalogoIds.TiposTramite.AltaEstablecimiento,
                LicenciaSanitariaId = licenciaId,
                Estado = estado,
                Orden = orden
            };

            db.ChecklistRequisitos.Add(fila);
            creadas.Add(fila);
        }

        return creadas;
    }
}
