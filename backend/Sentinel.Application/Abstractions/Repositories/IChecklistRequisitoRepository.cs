using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;

namespace Sentinel.Application.Abstractions.Repositories;

public interface IChecklistRequisitoRepository
{
    Task<ChecklistRequisito?> UpdateAsync(Guid id, EstadoRequisito estado);
}
