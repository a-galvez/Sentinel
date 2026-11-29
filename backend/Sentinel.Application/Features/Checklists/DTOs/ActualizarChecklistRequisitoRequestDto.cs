using System.Text.Json.Serialization;
using Sentinel.Domain.Enums;

namespace Sentinel.Application.Features.Checklists.DTOs;

public class ActualizarChecklistRequisitoRequestDto
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public EstadoRequisito? Estado { get; set; }
}
