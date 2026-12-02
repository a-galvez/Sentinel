using Sentinel.Application.Features.TiposDocumento;

namespace Sentinel.Application.Features.Checklists.DTOs;

// Contrato del checklist de un registro sanitario (Docs/sentinel-openapi.yaml: Checklist).
public sealed class ChecklistDto
{
    public string Origen { get; set; } = string.Empty;
    public Guid OrigenId { get; set; }
    public TipoDocumentoResumenDto TipoDocumento { get; set; } = new();
    public AvanceDto Avance { get; set; } = new();
    public BloqueoDto Bloqueo { get; set; } = new();
    public List<RequisitoChecklistDto> Requisitos { get; set; } = new();
}

public sealed class RequisitoChecklistDto
{
    public Guid ChecklistRequisitoId { get; set; }
    public int RequisitoId { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    public string TipoRequisito { get; set; } = string.Empty;
    public bool Obligatorio { get; set; }
    public int Orden { get; set; }
    public string Estado { get; set; } = string.Empty;
    public ResponsableDto? Responsable { get; set; }
    public DateOnly? FechaLimite { get; set; }
    public DateTime? FechaCumplimiento { get; set; }
}

public sealed class ResponsableDto
{
    public Guid UsuarioId { get; set; }
    public string Nombre { get; set; } = string.Empty;
}

public sealed class AvanceDto
{
    public int Cumplidos { get; set; }
    public int Total { get; set; }
    public double Porcentaje { get; set; }
}

public sealed class BloqueoDto
{
    public bool Bloqueado { get; set; }
    public List<TipoDocumentoResumenDto> Faltantes { get; set; } = new();
}
