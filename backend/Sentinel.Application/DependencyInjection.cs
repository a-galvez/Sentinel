using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using Sentinel.Application.Features.Establecimientos.Listar;
using Sentinel.Application.Features.LicenciasSanitarias.DarDeBaja;
using Sentinel.Application.Features.LicenciasSanitarias.Listar;
using Sentinel.Application.Features.LicenciasSanitarias.Obtener;
using Sentinel.Application.Features.LicenciasSanitarias.RegistrarEmision;
using Sentinel.Application.Features.LicenciasSanitarias.Verificar;

namespace Sentinel.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);

        services.AddScoped<ListarEstablecimientos>();
        services.AddScoped<ListarLicencias>();
        services.AddScoped<ObtenerLicencia>();
        services.AddScoped<RegistrarEmisionLicencia>();
        services.AddScoped<DarDeBajaLicencia>();
        services.AddScoped<VerificarLicencia>();

        return services;
    }
}
