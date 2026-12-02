using Sentinel.Application.Abstractions;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.TiposDocumento;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;

namespace Sentinel.Application.Features.Checklists.Mappers;

public static class ChecklistMapper
{
    public static List<RequisitoChecklistDto> Requisitos(
        IReadOnlyList<FilaConRequisito> filas,
        IReadOnlyDictionary<Guid, string> responsables,
        IReadOnlyDictionary<int, bool> obligatorios)
        => filas
            .OrderBy(f => f.Fila.Orden)
            .ThenBy(f => f.Fila.RequisitoId)
            .Select(f => new RequisitoChecklistDto
            {
                ChecklistRequisitoId = f.Fila.ChecklistRequisitoId,
                RequisitoId = f.Fila.RequisitoId,
                Descripcion = f.Requisito.Descripcion,
                TipoRequisito = NombreTipoRequisito(f.Requisito.TipoRequisitoId),
                Obligatorio = obligatorios.GetValueOrDefault(f.Fila.RequisitoId, true),
                Orden = f.Fila.Orden,
                Estado = f.Fila.Estado.ToString(),
                Responsable = f.Fila.ResponsableUsuarioId is { } responsableId
                    ? new ResponsableDto
                    {
                        UsuarioId = responsableId,
                        Nombre = responsables.GetValueOrDefault(responsableId, string.Empty)
                    }
                    : null,
                FechaLimite = f.Fila.FechaLimite,
                FechaCumplimiento = f.Fila.FechaCumplimiento
            })
            .ToList();

    public static AvanceDto Avance(IReadOnlyList<FilaConRequisito> filas)
    {
        var total = filas.Count;
        var cumplidos = filas.Count(f => f.Fila.Estado == EstadoRequisito.Cumplido);

        return new AvanceDto
        {
            Cumplidos = cumplidos,
            Total = total,
            Porcentaje = total == 0
                ? 0
                : Math.Round(cumplidos * 100d / total, 1)
        };
    }

    public static async Task<List<TipoDocumentoResumenDto>> FaltantesAsync(
        IReadOnlyList<DependenciaPendiente> faltantes,
        IDocumentoRepository documentos,
        CancellationToken ct)
    {
        if (faltantes.Count == 0)
            return [];

        var tipos = await documentos.ObtenerTiposDocumentoAsync(
            faltantes.Select(f => f.TipoDocumentoId).ToList(),
            ct);

        var porId = tipos.ToDictionary(t => t.TipoDocumentoId);

        return faltantes
            .Select(f => porId.TryGetValue(f.TipoDocumentoId, out var tipo)
                ? tipo.ToResumenDto()
                : new TipoDocumentoResumenDto
                {
                    TipoDocumentoId = f.TipoDocumentoId,
                    Nombre = f.TipoDocumentoNombre
                })
            .ToList();
    }

    private static string NombreTipoRequisito(int tipoRequisitoId) => tipoRequisitoId switch
    {
        CatalogoIds.TiposRequisito.Dato => "Dato",
        CatalogoIds.TiposRequisito.Accion => "Accion",
        _ => "Documento"
    };
}
