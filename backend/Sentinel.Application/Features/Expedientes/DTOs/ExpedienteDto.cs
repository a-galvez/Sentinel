using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.Productos.DTOs;

namespace Sentinel.Application.Features.Expedientes.DTOs;

// Contrato de Docs/sentinel-openapi.yaml: Expediente.
public sealed class ExpedienteDto
{
    public DateTime GeneradoEn { get; set; }
    public EmpresaExpedienteDto Empresa { get; set; } = new();
    public ProductoExpedienteDto Producto { get; set; } = new();
    public RegistroSanitarioDto? Registro { get; set; }
    public ChecklistDto? Checklist { get; set; }
}

public sealed class EmpresaExpedienteDto
{
    public string Nombre { get; set; } = string.Empty;
}

public sealed class ProductoExpedienteDto
{
    public Guid ProductoId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public CategoriaProductoDto Categoria { get; set; } = new();
}
