using Sentinel.Domain.Enums;

namespace Sentinel.Application.Abstractions.Repositories;

public enum ResultadoActualizacionChecklist
{
    Actualizado,
    NoEncontrado,
    SoloLectura
}

public interface IChecklistRequisitoRepository
{
    Task<ResultadoActualizacionChecklist> UpdateAsync(Guid id, EstadoRequisito estado);
}
