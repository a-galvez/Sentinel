using FluentValidation;

namespace Sentinel.Application.Features.Auth.Login;

public sealed class LoginValidator : AbstractValidator<LoginRequest>
{
    public LoginValidator()
    {
        RuleFor(r => r.Correo).NotEmpty().EmailAddress();
        RuleFor(r => r.Password)
            .NotEmpty().WithMessage("La contraseña es obligatoria.")
            .MinimumLength(8).WithMessage("La contraseña debe tener al menos 8 caracteres.")
            .MaximumLength(128).WithMessage("La contraseña no puede superar 128 caracteres.")
            .Matches("[A-Z]").WithMessage("La contraseña debe incluir al menos una letra mayúscula.")
            .Matches("[0-9]").WithMessage("La contraseña debe incluir al menos un número.")
            .Matches("[^A-Za-z0-9\\s]").WithMessage("La contraseña debe incluir al menos un carácter especial.");
    }
}
