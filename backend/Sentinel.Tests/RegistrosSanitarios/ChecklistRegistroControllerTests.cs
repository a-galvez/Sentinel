using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Tests.Builders;
using Sentinel.Tests.Productos;

namespace Sentinel.Tests.RegistrosSanitarios;

public class ChecklistRegistroControllerTests : ProductosTestBase
{
    [Fact]
    public async Task ObtenerChecklist_devuelve_200_con_requisitos_y_avance()
    {
        await using var db = await CrearBaseAsync();
        var (producto, registro) = await SembrarProductoConRegistroAsync(db);

        registro.Estado = EstadoVencimiento.EnTramite;
        SembrarChecklist(db, producto.ProductoId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Cumplido),
            (CatalogoIds.Requisitos.DeclaracionJurada, 2, EstadoRequisito.Pendiente),
            (CatalogoIds.Requisitos.PagoTarifa, 3, EstadoRequisito.Pendiente));
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        Assert.Equal("Registro", dto.Origen);
        Assert.Equal(registro.RegistroSanitarioId, dto.OrigenId);
        Assert.Equal("REG-MED", dto.TipoDocumento.Codigo);
        Assert.Equal(3, dto.Requisitos.Count);
        Assert.Equal(new[] { 1, 2, 3 }, dto.Requisitos.Select(r => r.Orden));
        Assert.Equal("Documento", dto.Requisitos[0].TipoRequisito);
        Assert.Equal("Accion", dto.Requisitos[2].TipoRequisito);
        Assert.Equal("Cumplido", dto.Requisitos[0].Estado);
        Assert.Equal(1, dto.Avance.Cumplidos);
        Assert.Equal(3, dto.Avance.Total);
        Assert.Equal(33.3, dto.Avance.Porcentaje);
    }

    [Fact]
    public async Task ObtenerChecklist_bloquea_si_falta_la_licencia_dependiente()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        SembrarChecklist(db, producto.ProductoId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Pendiente));
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        Assert.True(dto.Bloqueo.Bloqueado);
        var faltante = Assert.Single(dto.Bloqueo.Faltantes);
        Assert.Equal(CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, faltante.TipoDocumentoId);
        Assert.Equal("LIC-DROG", faltante.Codigo);
    }

    [Fact]
    public async Task ObtenerChecklist_sin_bloqueo_con_licencia_dependiente_vigente()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var establecimiento = EstablecimientoBuilder.Crear(
            EmpresaId,
            CatalogoIds.TiposEstablecimiento.Drogueria);
        db.Establecimientos.Add(establecimiento);

        db.Licencias.Add(new LicenciaSanitaria
        {
            LicenciaSanitariaId = Guid.NewGuid(),
            EstablecimientoId = establecimiento.EstablecimientoId,
            EmpresaId = EmpresaId,
            TipoDocumentoId = CatalogoIds.TiposDocumento.LicenciaSanitariaProducto,
            Estado = EstadoVencimiento.Vigente,
            NumeroLicencia = "LIC-DROG-001",
            FechaEmision = Hoy.AddMonths(-6),
            FechaVencimiento = Hoy.AddMonths(6),
            DadoDeBaja = false
        });

        SembrarChecklist(db, producto.ProductoId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Pendiente));
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        Assert.False(dto.Bloqueo.Bloqueado);
        Assert.Empty(dto.Bloqueo.Faltantes);
    }

    [Fact]
    public async Task ObtenerChecklist_resuelve_el_responsable()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var usuario = UsuarioBuilder.Crear(EmpresaId, nombre: "María López");
        db.Usuarios.Add(usuario);

        var filas = SembrarChecklist(db, producto.ProductoId,
            (CatalogoIds.Requisitos.SolicitudArsa, 1, EstadoRequisito.Pendiente));
        filas[0].ResponsableUsuarioId = usuario.UsuarioId;

        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        var ok = Assert.IsType<OkObjectResult>(result);
        var dto = Assert.IsType<ChecklistDto>(ok.Value);

        var responsable = Assert.IsType<ResponsableDto>(dto.Requisitos[0].Responsable);
        Assert.Equal(usuario.UsuarioId, responsable.UsuarioId);
        Assert.Equal("María López", responsable.Nombre);
    }

    [Fact]
    public async Task ObtenerChecklist_producto_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(Guid.NewGuid(), default);

        Assert404(result);
    }

    [Fact]
    public async Task ObtenerChecklist_producto_dado_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var producto = ProductoMedicamento();
        producto.DadoDeBaja = true;
        db.Productos.Add(producto);
        db.RegistrosSanitarios.Add(RegistroNoVerificado(producto.ProductoId));
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        Assert404(result);
    }

    [Fact]
    public async Task ObtenerChecklist_producto_de_otra_empresa_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var otraEmpresa = Guid.NewGuid();
        var producto = ProductoBuilder.Crear(
            otraEmpresa,
            categoriaProductoId: CatalogoIds.CategoriasProducto.Medicamento);
        db.Productos.Add(producto);
        db.RegistrosSanitarios.Add(RegistroSanitarioBuilder.Crear(otraEmpresa, producto.ProductoId));
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        Assert404(result);
    }

    [Fact]
    public async Task ObtenerChecklist_registro_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var producto = ProductoMedicamento();
        db.Productos.Add(producto);
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        Assert404(result);
    }

    [Fact]
    public async Task ObtenerChecklist_registro_dado_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var (producto, registro) = await SembrarProductoConRegistroAsync(db);

        registro.DadoDeBaja = true;
        await db.SaveChangesAsync(default);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        Assert404(result);
    }

    [Fact]
    public async Task ObtenerChecklist_sin_checklist_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var (producto, _) = await SembrarProductoConRegistroAsync(db);

        var controller = CrearRegistrosController(db);

        var result = await controller.ObtenerChecklist(producto.ProductoId, default);

        Assert404(result);
    }

    private static void Assert404(IActionResult result)
    {
        var notFound = Assert.IsType<ObjectResult>(result);
        Assert.Equal(404, notFound.StatusCode);
    }

    private List<ChecklistRequisito> SembrarChecklist(
        AppDbContext db,
        Guid productoId,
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
                TipoTramiteId = CatalogoIds.TiposTramite.AltaProducto,
                ProductoId = productoId,
                Estado = estado,
                Orden = orden
            };

            db.ChecklistRequisitos.Add(fila);
            creadas.Add(fila);
        }

        return creadas;
    }
}
