using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Checklists.DTOs;

namespace Sentinel.API.Controllers.Checklists;


[ApiController]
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

        var actualizado = await _checklistRequisitos.UpdateAsync(id, request.Estado!.Value);
        if (actualizado is null)
        {
            return NotFound();
        }

        return NoContent();
    }
}
