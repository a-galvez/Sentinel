using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Infrastructure.Repositories;

public sealed class ChecklistRequisitoRepository(AppDbContext db, IClock clock) : IChecklistRequisitoRepository
{
    public async Task<ChecklistRequisito?> UpdateAsync(Guid id, EstadoRequisito estado)
    {
        var cr = await db.ChecklistRequisitos
            .SingleOrDefaultAsync(c => c.ChecklistRequisitoId == id);

        if (cr is null) return null;

        cr.Estado = estado;
        cr.FechaCumplimiento = estado == EstadoRequisito.Cumplido
            ? clock.UtcAhora
            : null;

        await db.SaveChangesAsync();
        return cr;
    }
}
