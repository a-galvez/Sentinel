using Sentinel.API.Controllers.Alertas;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Builders;
using Sentinel.Tests.Establecimientos;

namespace Sentinel.Tests.Alertas;

public abstract class AlertasTestBase : EstablecimientosTestBase
{
    protected AlertasController CrearAlertasController(AppDbContext db)
        => new(new RegistroSanitarioRepository(db), new LicenciaRepository(db), Clock);

    protected async Task<Producto> SembrarProductoAsync(
        AppDbContext db, Guid? empresaId = null, bool dadoDeBaja = false)
    {
        var producto = ProductoBuilder.Crear(empresaId ?? EmpresaId);
        producto.DadoDeBaja = dadoDeBaja;

        db.Productos.Add(producto);
        await db.SaveChangesAsync();

        return producto;
    }

    protected async Task<RegistroSanitario> SembrarRegistroAsync(
        AppDbContext db,
        Guid productoId,
        DateOnly? fechaVencimiento,
        Guid? empresaId = null,
        bool dadoDeBaja = false)
    {
        var registro = RegistroSanitarioBuilder.Crear(
            empresaId ?? EmpresaId,
            productoId,
            numeroRegistro: $"RS-{Guid.NewGuid():N}",
            fechaEmision: fechaVencimiento?.AddYears(-1),
            fechaVencimiento: fechaVencimiento);

        registro.DadoDeBaja = dadoDeBaja;

        db.RegistrosSanitarios.Add(registro);
        await db.SaveChangesAsync();

        return registro;
    }
}
