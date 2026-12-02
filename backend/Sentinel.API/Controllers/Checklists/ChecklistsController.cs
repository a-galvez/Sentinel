using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Checklists.DTOs;

namespace Sentinel.API.Controllers.Checklists;


[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ChecklistsController : ControllerBase
{
    private readonly IChecklistRequisitoRepository _checklistRequisitos;

    private readonly IValidator<ActualizarChecklistRequisitoRequestDto> _updateValidator;

    public ChecklistsController(
        IChecklistRequisitoRepository checklistRequisitos,
        IValidator<ActualizarChecklistRequisitoRequestDto> updateValidator)
    {
        _checklistRequisitos = checklistRequisitos;
        _updateValidator = updateValidator;
    }

    [HttpPatch("{id}")]
    public async Task<IActionResult> ActualizarChecklistRequisito(
        Guid id, [FromBody] ActualizarChecklistRequisitoRequestDto request)
    {
        var validationResult = await _updateValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var resultado = await _checklistRequisitos.UpdateAsync(id, request.Estado!.Value);

        return resultado switch
        {
            ResultadoActualizacionChecklist.Actualizado => NoContent(),
            ResultadoActualizacionChecklist.NoEncontrado => NotFound(),
            ResultadoActualizacionChecklist.SoloLectura => Conflict(new ProblemDetails
            {
                Status = StatusCodes.Status409Conflict,
                Title = "Conflicto",
                Detail = "El documento ya fue emitido; el checklist es de solo lectura."
            }),
            _ => StatusCode(StatusCodes.Status500InternalServerError)
        };
    }
}
