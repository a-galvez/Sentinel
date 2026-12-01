using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Infrastructure.Repositories;

public sealed class EstablecimientoRepository(AppDbContext db) : IEstablecimientoRepository
{
    public Task<int> CountAsync(CancellationToken ct)
    => db.Establecimientos.CountAsync(ct);

    public async Task<IEnumerable<Establecimiento>> GetPagedAsync(int pagina, int tamanoPagina, CancellationToken ct)
        => await db.Establecimientos
            .AsNoTracking()
            .OrderBy(e => e.Nombre)
            .ThenBy(e => e.EstablecimientoId)
            .Skip((pagina - 1) * tamanoPagina)
            .Take(tamanoPagina)
            .ToListAsync(ct);

    public Task<int> CountAsync(
        string? q, EstadoVencimiento? estado, DateOnly hoy, CancellationToken ct)
        => Filtrar(q, estado, hoy).CountAsync(ct);

    public async Task<IEnumerable<Establecimiento>> GetPagedAsync(
        string? q, EstadoVencimiento? estado,
        DateOnly hoy, int pagina, int tamanoPagina, CancellationToken ct)
        => await Filtrar(q, estado, hoy)
            .AsNoTracking()
            .OrderBy(e => e.Nombre)
            .ThenBy(e => e.EstablecimientoId)
            .Skip((pagina - 1) * tamanoPagina)
            .Take(tamanoPagina)
            .ToListAsync(ct);

    public void Agregar(Establecimiento establecimiento)
    => db.Establecimientos.Add(establecimiento);

    public Task<Establecimiento?> ObtenerAsync(Guid establecimientoId, CancellationToken ct)
    => db.Establecimientos
        .AsNoTracking()
        .SingleOrDefaultAsync(e => e.EstablecimientoId == establecimientoId, ct);

    public Task<Establecimiento?> ObtenerParaModificarAsync(Guid establecimientoId, CancellationToken ct)
    => db.Establecimientos
        .SingleOrDefaultAsync(e => e.EstablecimientoId == establecimientoId, ct);

    public async Task<IEnumerable<Establecimiento>> GetByIdsAsync(IReadOnlyList<Guid> establecimientoIds, CancellationToken ct)
    {
        if (establecimientoIds.Count == 0) return [];

        var ids = establecimientoIds.ToList();
        return await db.Establecimientos
            .AsNoTracking()
            .Where(e => ids.Contains(e.EstablecimientoId))
            .ToListAsync(ct);
    }

    // El filtro de estado se aplica sobre la licencia sanitaria del establecimiento.
    // Vigente/PorVencer/Vencido se calculan desde FechaVencimiento; NoVerificado/EnTramite
    // usan el Estado almacenado (sin fecha). Mismos criterios que LicenciaRepository.Filtrar
    // y ProductoRepository.ListarAsync para no contradecir lo que se muestra.
    private IQueryable<Establecimiento> Filtrar(
        string? q, EstadoVencimiento? estado, DateOnly hoy)
    {
        IQueryable<Establecimiento> consulta = db.Establecimientos;

        if (!string.IsNullOrWhiteSpace(q))
        {
            var texto = q.Trim().ToLower();
            consulta = consulta.Where(e =>
                e.Nombre.ToLower().Contains(texto)
                || e.Ubicacion.ToLower().Contains(texto));
        }

        if (estado is null) return consulta;

        var limite = hoy.AddDays(EstadoVencimientoCalculator.DiasUmbralPorVencer);

        return estado switch
        {
            EstadoVencimiento.Vencido => consulta.Where(e =>
                db.Licencias.Any(l =>
                    l.EstablecimientoId == e.EstablecimientoId
                    && l.TipoDocumentoId != null
                    && l.FechaVencimiento < hoy)),
            EstadoVencimiento.PorVencer => consulta.Where(e =>
                db.Licencias.Any(l =>
                    l.EstablecimientoId == e.EstablecimientoId
                    && l.TipoDocumentoId != null
                    && l.FechaVencimiento >= hoy
                    && l.FechaVencimiento <= limite)),
            EstadoVencimiento.Vigente => consulta.Where(e =>
                db.Licencias.Any(l =>
                    l.EstablecimientoId == e.EstablecimientoId
                    && l.TipoDocumentoId != null
                    && l.FechaVencimiento > limite)),
            // NoVerificado y EnTramite no tienen fecha de vencimiento.
            _ => consulta.Where(e =>
                db.Licencias.Any(l =>
                    l.EstablecimientoId == e.EstablecimientoId
                    && l.TipoDocumentoId != null
                    && l.FechaVencimiento == null
                    && l.Estado == estado))
        };
    }
}
