using Sentinel.Domain.Enums;

namespace Sentinel.Domain.Calculos;

public static class GrupoAlertaCalculator
{
    // El repositorio solo entrega vencimientos de hasta 90 días (incluye vencidos).
    public static GrupoAlerta Calcular(int diasParaVencer) => diasParaVencer switch
    {
        < 0 => GrupoAlerta.Vencidos,
        <= 30 => GrupoAlerta.Hasta30Dias,
        <= 60 => GrupoAlerta.De31A60Dias,
        _ => GrupoAlerta.De61A90Dias
    };
}
