using Sentinel.Application.Features.LicenciasSanitarias;
using Sentinel.Domain.Calculos;
using Sentinel.Domain.Entities;

namespace Sentinel.Application.Features.Alertas;

public static class AlertasDtoExtensions
{
    public static AlertaDto ToAlerta(this RegistroSanitario registro, DateOnly hoy)
    {
        var vence = registro.FechaVencimiento!.Value;

        return new AlertaDto
        {
            Tipo = "Producto",
            ProductoId = registro.ProductoId,
            Nombre = registro.Producto?.Nombre ?? string.Empty,
            Numero = registro.NumeroRegistro ?? string.Empty,
            FechaVencimiento = vence,
            DiasParaVencer = EstadoVencimientoCalculator.DiasRestantes(vence, hoy),
            Estado = EstadoVencimientoCalculator.Calcular(vence, hoy).ToContrato()
        };
    }

    public static AlertaDto ToAlerta(this LicenciaSanitaria licencia, DateOnly hoy)
    {
        var vence = licencia.FechaVencimiento!.Value;

        return new AlertaDto
        {
            Tipo = "Licencia",
            EstablecimientoId = licencia.EstablecimientoId,
            Nombre = licencia.Establecimiento?.Nombre ?? string.Empty,
            Numero = licencia.NumeroLicencia ?? string.Empty,
            FechaVencimiento = vence,
            DiasParaVencer = EstadoVencimientoCalculator.DiasRestantes(vence, hoy),
            Estado = EstadoVencimientoCalculator.Calcular(vence, hoy).ToContrato()
        };
    }
}
