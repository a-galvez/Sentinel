using FluentValidation;
using Sentinel.Domain.Enums;

namespace Sentinel.Application.Features.Establecimientos.Listar;

public sealed class ListarEstablecimientosValidator : AbstractValidator<ListarEstablecimientosRequest>
{
    public ListarEstablecimientosValidator()
    {
        RuleFor(r => r.Pagina)
            .GreaterThanOrEqualTo(1).WithMessage("La página debe ser mayor o igual a 1.");

        RuleFor(r => r.TamanoPagina)
            .InclusiveBetween(1, 100).WithMessage("El tamaño de página debe estar entre 1 y 100.");

        RuleFor(r => r.Q)
            .MaximumLength(200).WithMessage("La búsqueda no puede superar 200 caracteres.")
            .When(r => !string.IsNullOrWhiteSpace(r.Q));

        RuleFor(r => r.Estado)
            .Must(estado => Enum.GetNames<EstadoVencimiento>().Contains(estado))
            .When(r => !string.IsNullOrWhiteSpace(r.Estado))
            .WithMessage("El estado no es válido. Valores permitidos: NoVerificado, EnTramite, Vigente, PorVencer, Vencido.");
    }
}
