using Sentinel.API.Controllers.Expedientes;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Infrastructure.Services;
using Sentinel.Tests.Helpers;
using Sentinel.Tests.Productos;
using Sentinel.Tests.Requisitos;

namespace Sentinel.Tests.Expedientes;

public abstract class ExpedientesTestBase : ProductosTestBase
{
    protected ExpedientesController CrearExpedienteController(AppDbContext db)
        => new(
            new ProductoRepository(db),
            new RegistroSanitarioRepository(db),
            new ChecklistRepository(db),
            new DocumentoRepository(db),
            new CatalogoRepository(db),
            new EmpresaRepository(db),
            new UsuarioRepository(db),
            new EvaluadorDependencias(db, new RelojFijo(Hoy)),
            new FakeTenant(EmpresaId, UsuarioId),
            new RelojFijo(Hoy));
}
