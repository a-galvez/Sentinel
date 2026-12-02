namespace Sentinel.Domain.Constantes;

public static class CatalogoIds
{
    public static class CategoriasProducto
    {
        public const int Medicamento = 1;
        public const int DispositivoMedico = 2;
        public const int Cosmetico = 3;
        public const int Alimento = 4;
    }

    public static class TiposEstablecimiento
    {
        public const int Farmacia = 1;
        public const int Botica = 2;
        public const int Drogueria = 3;
    }

    public static class TiposTramite
    {
        public const int AltaProducto = 1;
        public const int AltaEstablecimiento = 2;
        public const int RenovacionLicencia = 3;
    }

    public static class TiposDocumento
    {
        // El sufijo indica a qué entidad se asocia el documento.
        // El Codigo (string, único en BD) es el identificador estable de negocio;
        // estos int son los ids que el seed fija para que el código no dependa de la secuencia.
        public const int RegistroSanitarioProducto = 1;             // Producto · REG-MED
        public const int PermisoImportacionProducto = 2;            // Producto (reservado)
        public const int LicenciaSanitariaProducto = 3;             // Establecimiento · LIC-DROG
        public const int LicenciaFuncionamientoEstablecimiento = 4; // Establecimiento · LIC-FARM
        public const int RegistroPropietarioEstablecimiento = 5;    // Establecimiento (reservado)
        public const int AvisoFuncionamientoEstablecimiento = 6;    // Establecimiento (reservado)
        public const int RegistroCosmeticoProducto = 7;             // Producto · REG-COS
        public const int RegistroDispositivoMedico = 8;             // Producto · REG-DEV
        public const int RegistroSanitarioAlimento = 9;             // Producto · REG-ALI
    }

    public static class Requisitos
    {
        // Compartidos entre varios documentos.
        public const int SolicitudArsa = 1;          // Documento
        public const int DeclaracionJurada = 2;      // Documento
        public const int PlanosLocal = 3;            // Documento (LIC)
        public const int PagoTarifa = 5;             // Acción (LIC, REG-MED, REG-COS, REG-DEV, REG-ALI)
        public const int FichaTecnica = 6;           // Documento (REG-MED, REG-COS, REG-DEV, REG-ALI)
        public const int CertificadoBpm = 7;         // Documento (REG-COS, REG-DEV, REG-ALI)
        public const int Etiqueta = 8;               // Documento (REG-MED, REG-COS, REG-DEV, REG-ALI)

        // Licencias.
        public const int CarneRegencia = 4;          // Documento
        public const int PoderLegal = 9;             // Documento (LIC, REG-COS, REG-DEV, REG-ALI)
        public const int EscrituraConstitucion = 10; // Documento (LIC, REG-MED, REG-DEV, REG-ALI)
        public const int CroquisDireccion = 11;      // Documento (LIC)
        public const int VigenciaSolicitada = 12;    // Dato (LIC)

        // REG-MED.
        public const int NumeroLicenciaDistribuidor = 13;    // Dato
        public const int FormulaCualiCuantitativa = 14;      // Documento
        public const int MetodologiaAnalitica = 15;          // Documento
        public const int DescripcionProcesoFabricacion = 16; // Documento
        public const int ContratoFabricacion = 17;           // Documento
        public const int MedidasPrecaucionSeguridad = 18;    // Documento
        public const int MonografiaInserto = 19;             // Documento

        // REG-COS.
        public const int FormulaCualitativaCosmetico = 20;    // Documento
        public const int ContratoTerceros = 21;               // Documento

        // Compartidos por REG-DEV y REG-ALI.
        public const int CertificadoLibreVenta = 22;          // Documento

        // REG-DEV.
        public const int DescripcionDispositivo = 23;         // Documento
        public const int ClasificacionRiesgo = 24;            // Dato
        public const int MetodoEsterilizacion = 25;           // Documento
        public const int EstudiosBiocompatibilidad = 26;      // Documento

        // REG-ALI.
        public const int LicenciaSanitariaFabricante = 27;    // Dato
        public const int FormulaAlimento = 28;                // Documento
        public const int AnalisisLaboratorio = 29;            // Documento
    }

    public static class Reglas
    {
        public const int LicenciaFarmacia = 1;       // Farmacia → LIC-FARM
        public const int LicenciaDrogueria = 2;      // Droguería → LIC-DROG
        public const int RegistroMedicamento = 3;    // Medicamento → REG-MED
        public const int RegistroCosmetico = 4;      // Cosmético → REG-COS
        public const int RegistroDispositivo = 5;    // Dispositivo médico → REG-DEV
        public const int RegistroAlimento = 6;       // Alimento → REG-ALI
    }

    public static class AmbitosDocumento
    {
        public const int Producto = 1;
        public const int Establecimiento = 2;
    }

    public static class TiposRequisito
    {
        public const int Documento = 1;
        public const int Dato = 2;
        public const int Accion = 3;
    }
}
