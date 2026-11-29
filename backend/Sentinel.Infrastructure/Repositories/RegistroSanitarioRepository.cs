using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Infrastructure.Repositories;

public sealed class RegistroSanitarioRepository(AppDbContext db) : IRegistroSanitarioRepository
{
    public Task<RegistroSanitario?> ObtenerAsync(Guid registroSanitarioId, CancellationToken ct)
        => db.RegistrosSanitarios
            .SingleOrDefaultAsync(r => r.RegistroSanitarioId == registroSanitarioId, ct);

    public Task<RegistroSanitario?> ObtenerPorProductoAsync(Guid productoId, CancellationToken ct)
        => (from r in db.RegistrosSanitarios
            join p in db.Productos on r.ProductoId equals p.ProductoId
            where r.ProductoId == productoId
            select r)
           .SingleOrDefaultAsync(ct);

    public Task<bool> ExisteNumeroAsync(
        Guid empresaId,
        string numero,
        Guid? excluirRegistroSanitarioId,
        CancellationToken ct)
        => db.RegistrosSanitarios
            .IgnoreQueryFilters()
            .AnyAsync(r => r.EmpresaId == empresaId
                           && r.NumeroRegistro == numero
                           && (excluirRegistroSanitarioId == null
                               || r.RegistroSanitarioId != excluirRegistroSanitarioId), ct);

    public async Task<IReadOnlyList<RegistroSanitario>> VencimientosAsync(DateOnly hoy, CancellationToken ct)
    {
        var limite = hoy.AddDays(EstadoVencimientoCalculator.DiasUmbralPorVencer);

        // El Any sobre Productos hereda el filtro global: excluye producto de otra empresa o dado de baja.
        return await db.RegistrosSanitarios
            .AsNoTracking()
            .Include(r => r.Producto)
            .Where(r => r.FechaVencimiento != null
                        && r.FechaVencimiento <= limite
                        && db.Productos.Any(p => p.ProductoId == r.ProductoId))
            .OrderBy(r => r.FechaVencimiento)
            .ThenBy(r => r.RegistroSanitarioId)
            .ToListAsync(ct);
    }

    public void Agregar(RegistroSanitario registro)
        => db.RegistrosSanitarios.Add(registro);

    public async Task<List<RegistroSanitario>> ObtenerPorProductosAsync(
        IReadOnlyCollection<Guid> productoIds,
        CancellationToken ct)
    {
        if (productoIds.Count == 0)
            return new List<RegistroSanitario>();

        var ids = productoIds.ToList();

        return await db.RegistrosSanitarios
            .Where(r => ids.Contains(r.ProductoId))
            .ToListAsync(ct);
    }

}
