using Microsoft.EntityFrameworkCore;
using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Infrastructure.Repositories;

public sealed class ChecklistRequisitoRepository(AppDbContext db, IClock clock) : IChecklistRequisitoRepository
{
    public async Task<ResultadoActualizacionChecklist> UpdateAsync(Guid id, EstadoRequisito estado)
    {
        var cr = await db.ChecklistRequisitos
            .SingleOrDefaultAsync(c => c.ChecklistRequisitoId == id);

        if (cr is null) return ResultadoActualizacionChecklist.NoEncontrado;

        // El checklist solo se puede editar mientras el documento esté EnTramite.
        // Los filtros globales ocultan el padre dado de baja, por eso se traduce a 404.
        if (cr.ProductoId is { } productoId)
        {
            var registro = await db.RegistrosSanitarios
                .SingleOrDefaultAsync(r => r.ProductoId == productoId);

            if (registro is null) return ResultadoActualizacionChecklist.NoEncontrado;
            if (registro.Estado != EstadoVencimiento.EnTramite)
                return ResultadoActualizacionChecklist.SoloLectura;
        }
        else if (cr.LicenciaSanitariaId is { } licenciaId)
        {
            var licencia = await db.Licencias
                .SingleOrDefaultAsync(l => l.LicenciaSanitariaId == licenciaId);

            if (licencia is null) return ResultadoActualizacionChecklist.NoEncontrado;
            if (licencia.Estado != EstadoVencimiento.EnTramite)
                return ResultadoActualizacionChecklist.SoloLectura;
        }
        else
        {
            return ResultadoActualizacionChecklist.NoEncontrado;
        }

        cr.Estado = estado;
        cr.FechaCumplimiento = estado == EstadoRequisito.Cumplido
            ? clock.UtcAhora
            : null;

        await db.SaveChangesAsync();
        return ResultadoActualizacionChecklist.Actualizado;
    }
}
