using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Sentinel.Application.Abstractions.Repositories;
using Sentinel.Application.Features.Checklists.DTOs;

namespace Sentinel.API.Controllers.Checklists;


[ApiController]
[Route("api/[controller]")]
public class ChecklistsController : ControllerBase
{
    private readonly IChecklistRepository _repository;

    private readonly IValidator<ActualizarChecklistRequisitoRequestDto> _updateValidator;

    public ChecklistsController(
        IChecklistRepository repository,
        IValidator<ActualizarChecklistRequisitoRequestDto> updateValidator)
    {
        _repository = repository;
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

        var actualizado = await _repository.UpdateAsync(id, request.Estado!.Value);
        if (actualizado is null)
        {
            return NotFound();
        }

        return NoContent();
    }
}
