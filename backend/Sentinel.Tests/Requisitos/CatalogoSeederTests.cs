using Sentinel.Domain.Constantes;
using Sentinel.Infrastructure.Seeding;

namespace Sentinel.Tests.Requisitos;

public class CatalogoSeederTests
{
    [Fact]
    public async Task Sembrar_dos_veces_no_duplica()
    {
        await using var db = DbContextEnMemoria.Crear();
        var seeder = new CatalogoSeeder(db);

        await seeder.SembrarAsync(default);
        var conteo1 = ContarTodo(db);

        await seeder.SembrarAsync(default);
        var conteo2 = ContarTodo(db);

        Assert.Equal(conteo1, conteo2);
    }

    [Fact]
    public async Task Siembra_las_seis_plantillas()
    {
        await using var db = DbContextEnMemoria.Crear();

        await new CatalogoSeeder(db).SembrarAsync(default);

        // LIC-FARM 9 + LIC-DROG 9 + REG-MED 13 + REG-COS 8 + REG-DEV 13 + REG-ALI 12
        Assert.Equal(64, db.DocumentosRequisito.Count());
    }

    [Fact]
    public async Task Siembra_las_seis_reglas_y_las_dos_dependencias()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        Assert.Equal(6, db.ReglasAplicabilidad.Count());
        Assert.Equal(2, db.DocumentosDependencia.Count());

        Assert.Contains(db.DocumentosDependencia, d =>
            d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioProducto
            && d.RequiereTipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaSanitariaProducto);

        Assert.Contains(db.DocumentosDependencia, d =>
            d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroDispositivoMedico
            && d.RequiereTipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaSanitariaProducto);
    }

    [Fact]
    public async Task Plantilla_medicamento_tiene_trece_requisitos_ordenados()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        var filas = db.DocumentosRequisito
            .Where(d => d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioProducto
                     && d.TipoTramiteId == CatalogoIds.TiposTramite.AltaProducto)
            .OrderBy(d => d.Orden)
            .ToList();

        Assert.Equal(13, filas.Count);
        Assert.Equal(Enumerable.Range(1, 13), filas.Select(f => f.Orden));

        var opcionales = new[]
        {
            CatalogoIds.Requisitos.MetodologiaAnalitica,
            CatalogoIds.Requisitos.DescripcionProcesoFabricacion,
            CatalogoIds.Requisitos.ContratoFabricacion,
            CatalogoIds.Requisitos.MonografiaInserto
        };

        foreach (var fila in filas)
            Assert.Equal(!opcionales.Contains(fila.RequisitoId), fila.Obligatorio);
    }

    [Fact]
    public async Task Plantillas_licencia_tienen_nueve_requisitos_ordenados()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        foreach (var tipo in new[]
        {
            CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto
        })
        {
            var filas = db.DocumentosRequisito
                .Where(d => d.TipoDocumentoId == tipo
                         && d.TipoTramiteId == CatalogoIds.TiposTramite.AltaEstablecimiento)
                .OrderBy(d => d.Orden)
                .ToList();

            Assert.Equal(9, filas.Count);
            Assert.Equal(Enumerable.Range(1, 9), filas.Select(f => f.Orden));
            Assert.False(filas.Single(f =>
                f.RequisitoId == CatalogoIds.Requisitos.PoderLegal).Obligatorio);
        }
    }

    [Fact]
    public async Task Plantilla_cosmetico_tiene_ocho_requisitos_ordenados()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        var filas = db.DocumentosRequisito
            .Where(d => d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroCosmeticoProducto
                     && d.TipoTramiteId == CatalogoIds.TiposTramite.AltaProducto)
            .OrderBy(d => d.Orden)
            .ToList();

        Assert.Equal(8, filas.Count);
        Assert.Equal(Enumerable.Range(1, 8), filas.Select(f => f.Orden));
        Assert.False(filas.Single(f =>
            f.RequisitoId == CatalogoIds.Requisitos.ContratoTerceros).Obligatorio);
    }

    [Fact]
    public async Task Plantilla_dispositivo_tiene_trece_requisitos_ordenados()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        var filas = db.DocumentosRequisito
            .Where(d => d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroDispositivoMedico
                     && d.TipoTramiteId == CatalogoIds.TiposTramite.AltaProducto)
            .OrderBy(d => d.Orden)
            .ToList();

        Assert.Equal(13, filas.Count);
        Assert.Equal(Enumerable.Range(1, 13), filas.Select(f => f.Orden));

        var opcionales = new[]
        {
            CatalogoIds.Requisitos.PoderLegal,
            CatalogoIds.Requisitos.MetodoEsterilizacion,
            CatalogoIds.Requisitos.EstudiosBiocompatibilidad
        };

        foreach (var fila in filas)
            Assert.Equal(!opcionales.Contains(fila.RequisitoId), fila.Obligatorio);
    }

    [Fact]
    public async Task Plantilla_alimento_tiene_doce_requisitos_ordenados()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        var filas = db.DocumentosRequisito
            .Where(d => d.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioAlimento
                     && d.TipoTramiteId == CatalogoIds.TiposTramite.AltaProducto)
            .OrderBy(d => d.Orden)
            .ToList();

        Assert.Equal(12, filas.Count);
        Assert.Equal(Enumerable.Range(1, 12), filas.Select(f => f.Orden));

        var opcionales = new[]
        {
            CatalogoIds.Requisitos.PoderLegal,
            CatalogoIds.Requisitos.LicenciaSanitariaFabricante
        };

        foreach (var fila in filas)
            Assert.Equal(!opcionales.Contains(fila.RequisitoId), fila.Obligatorio);
    }

    [Fact]
    public async Task Siembra_las_vigencias_del_negocio()
    {
        await using var db = DbContextEnMemoria.Crear();
        await new CatalogoSeeder(db).SembrarAsync(default);

        Assert.Equal(24, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento).VigenciaMeses);
        Assert.Equal(24, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaSanitariaProducto).VigenciaMeses);
        Assert.Equal(60, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioProducto).VigenciaMeses);
        Assert.Equal(60, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroCosmeticoProducto).VigenciaMeses);
        Assert.Equal(60, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroDispositivoMedico).VigenciaMeses);
        Assert.Equal(60, db.TiposDocumento.Single(t =>
            t.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioAlimento).VigenciaMeses);
    }

    private static (int tiposDocumento, int requisitos, int tiposTramite, int documentosRequisito) ContarTodo(
        Sentinel.Infrastructure.Persistence.AppDbContext db)
        => (db.TiposDocumento.Count(), db.Requisitos.Count(),
            db.TiposTramite.Count(), db.DocumentosRequisito.Count());
}
