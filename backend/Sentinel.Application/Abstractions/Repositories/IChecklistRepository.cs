
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Abstractions.Repositories;

public sealed record FilaConRequisito(ChecklistRequisito Fila, Requisito Requisito);

public interface IChecklistRepository
{
    Task<ChecklistRequisito?> ObtenerPorIdAsync(Guid checklistRequisitoId, CancellationToken ct);

    Task<List<FilaConRequisito>> FilasDeProductoAsync(Guid productoId, CancellationToken ct);
    Task<List<FilaConRequisito>> FilasDeLicenciaAsync(Guid licenciaId, CancellationToken ct);

    Task<bool> ExisteParaProductoAsync(Guid productoId, CancellationToken ct);
    Task<bool> ExisteParaLicenciaAsync(Guid licenciaId, CancellationToken ct);

    void Agregar(ChecklistRequisito fila);

    // Elimina físicamente las filas del checklist de un producto o licencia.
    // Se usa al reiniciar un documento dado de baja (vuelve a NoVerificado):
    // el checklist pertenece al trámite y debe reconstruirse desde cero.
    Task EliminarDeProductoAsync(Guid productoId, CancellationToken ct);
    Task EliminarDeLicenciaAsync(Guid licenciaId, CancellationToken ct);

    Task<HashSet<Guid>> LicenciaIdsConChecklistAsync(IReadOnlyList<Guid> licenciaIds, CancellationToken ct);
}
