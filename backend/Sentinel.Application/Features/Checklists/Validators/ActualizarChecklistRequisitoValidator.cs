using FluentValidation;
using Sentinel.Application.Features.Checklists.DTOs;

namespace Sentinel.Application.Features.Checklists.Validators;

public class ActualizarChecklistRequisitoValidator : AbstractValidator<ActualizarChecklistRequisitoRequestDto>
{

    public ActualizarChecklistRequisitoValidator()
    {
        RuleFor(x => x.Estado)
            .Cascade(CascadeMode.Stop)
            .NotNull().WithMessage("El estado es obligatorio.")
            .IsInEnum().WithMessage("El estado debe ser 'Cumplido' o 'Pendiente'.");
    }

}
