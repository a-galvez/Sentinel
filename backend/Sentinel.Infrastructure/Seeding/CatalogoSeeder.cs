using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Infrastructure.Persistence;

namespace Sentinel.Infrastructure.Seeding;

// Siembra los catálogos fijos del motor de requisitos (M6).
// Idempotente: usa ids fijos y sólo inserta lo que falta; correrlo N veces deja la BD igual.
//
// Contenido alineado con los procedimientos de ARSA usados en la demo:
// licencias LIC-FARM/LIC-DROG, registros REG-MED, REG-COS, REG-DEV y REG-ALI.
// El seeder NO actualiza filas existentes: si la base ya tiene el catálogo viejo,
// hay que resetearlo (scripts/reset_catalogo.sql) o usar una base nueva.
public sealed class CatalogoSeeder(AppDbContext db)
{
    public async Task SembrarAsync(CancellationToken ct)
    {
        await SembrarAmbitosDocumentoAsync(ct);
        await SembrarTiposRequisitoAsync(ct);
        await SembrarCategoriasProductoAsync(ct);
        await SembrarTiposEstablecimientoAsync(ct);
        await SembrarTiposTramiteAsync(ct);
        await SembrarTiposDocumentoAsync(ct);
        await SembrarRequisitosAsync(ct);
        await SembrarDocumentosRequisitoAsync(ct);
        await SembrarDependenciasAsync(ct);
        await SembrarReglasAsync(ct);

        await db.SaveChangesAsync(ct);
    }

    private async Task SembrarCategoriasProductoAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.CategoriasProducto,
            x => x.CategoriaProductoId == CatalogoIds.CategoriasProducto.Medicamento, ct,
            () => new CategoriaProducto { CategoriaProductoId = CatalogoIds.CategoriasProducto.Medicamento, Nombre = "Medicamento" });

        await AgregarSiFaltaAsync(db.CategoriasProducto,
            x => x.CategoriaProductoId == CatalogoIds.CategoriasProducto.DispositivoMedico, ct,
            () => new CategoriaProducto { CategoriaProductoId = CatalogoIds.CategoriasProducto.DispositivoMedico, Nombre = "Dispositivo médico" });

        await AgregarSiFaltaAsync(db.CategoriasProducto,
            x => x.CategoriaProductoId == CatalogoIds.CategoriasProducto.Cosmetico, ct,
            () => new CategoriaProducto { CategoriaProductoId = CatalogoIds.CategoriasProducto.Cosmetico, Nombre = "Cosmético" });

        await AgregarSiFaltaAsync(db.CategoriasProducto,
            x => x.CategoriaProductoId == CatalogoIds.CategoriasProducto.Alimento, ct,
            () => new CategoriaProducto { CategoriaProductoId = CatalogoIds.CategoriasProducto.Alimento, Nombre = "Alimento" });
    }

    private async Task SembrarTiposEstablecimientoAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.TiposEstablecimiento,
            x => x.TipoEstablecimientoId == CatalogoIds.TiposEstablecimiento.Farmacia, ct,
            () => new TipoEstablecimiento { TipoEstablecimientoId = CatalogoIds.TiposEstablecimiento.Farmacia, Nombre = "Farmacia" });

        await AgregarSiFaltaAsync(db.TiposEstablecimiento,
            x => x.TipoEstablecimientoId == CatalogoIds.TiposEstablecimiento.Botica, ct,
            () => new TipoEstablecimiento { TipoEstablecimientoId = CatalogoIds.TiposEstablecimiento.Botica, Nombre = "Botica" });

        await AgregarSiFaltaAsync(db.TiposEstablecimiento,
            x => x.TipoEstablecimientoId == CatalogoIds.TiposEstablecimiento.Drogueria, ct,
            () => new TipoEstablecimiento { TipoEstablecimientoId = CatalogoIds.TiposEstablecimiento.Drogueria, Nombre = "Droguería" });
    }

    private async Task SembrarTiposTramiteAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.TiposTramite,
            x => x.TipoTramiteId == CatalogoIds.TiposTramite.AltaProducto, ct,
            () => new TipoTramite { TipoTramiteId = CatalogoIds.TiposTramite.AltaProducto, Nombre = "Alta de producto" });

        await AgregarSiFaltaAsync(db.TiposTramite,
            x => x.TipoTramiteId == CatalogoIds.TiposTramite.AltaEstablecimiento, ct,
            () => new TipoTramite { TipoTramiteId = CatalogoIds.TiposTramite.AltaEstablecimiento, Nombre = "Alta de establecimiento" });

        await AgregarSiFaltaAsync(db.TiposTramite,
            x => x.TipoTramiteId == CatalogoIds.TiposTramite.RenovacionLicencia, ct,
            () => new TipoTramite { TipoTramiteId = CatalogoIds.TiposTramite.RenovacionLicencia, Nombre = "Renovación de licencia" });
    }

    private async Task SembrarTiposDocumentoAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioProducto, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.RegistroSanitarioProducto,
                Codigo = "REG-MED",
                Nombre = "Registro sanitario de medicamento",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Producto,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Registro Sanitario de Productos Farmacéuticos",
                VigenciaMeses = 60,
                Activo = true
            });

        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento,
                Codigo = "LIC-FARM",
                Nombre = "Licencia sanitaria de farmacia",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Establecimiento,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Licencias Sanitarias de Establecimientos Farmacéuticos",
                VigenciaMeses = 24,
                Activo = true
            });

        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.LicenciaSanitariaProducto,
                Codigo = "LIC-DROG",
                Nombre = "Licencia sanitaria de droguería",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Establecimiento,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Licencias Sanitarias de Establecimientos Farmacéuticos",
                VigenciaMeses = 24,
                Activo = true
            });

        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroCosmeticoProducto, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.RegistroCosmeticoProducto,
                Codigo = "REG-COS",
                Nombre = "Registro sanitario de cosmético",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Producto,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Registro Sanitario de Productos Cosméticos",
                VigenciaMeses = 60,
                Activo = true
            });

        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroDispositivoMedico, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.RegistroDispositivoMedico,
                Codigo = "REG-DEV",
                Nombre = "Registro sanitario de dispositivo médico",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Producto,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Registro Sanitario de Dispositivos Médicos",
                VigenciaMeses = 60,
                Activo = true
            });

        await AgregarSiFaltaAsync(db.TiposDocumento,
            x => x.TipoDocumentoId == CatalogoIds.TiposDocumento.RegistroSanitarioAlimento, ct,
            () => new TipoDocumento
            {
                TipoDocumentoId = CatalogoIds.TiposDocumento.RegistroSanitarioAlimento,
                Codigo = "REG-ALI",
                Nombre = "Registro sanitario de alimento",
                AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Producto,
                AutoridadEmisora = "ARSA",
                BaseLegal = "Reglamento de Registro Sanitario de Alimentos",
                VigenciaMeses = 60,
                Activo = true
            });
    }

    private async Task SembrarRequisitosAsync(CancellationToken ct)
    {
        await AgregarRequisitoAsync(CatalogoIds.Requisitos.SolicitudArsa,
            "Solicitud dirigida a la Agencia de Regulación Sanitaria (ARSA)", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.DeclaracionJurada,
            "Declaración jurada autenticada según formato de ARSA", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.PlanosLocal,
            "Planos de distribución interna y fotografías de cada área", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.CarneRegencia,
            "Carné y licencia de regencia vigente, o carné de colegiado del responsable técnico", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.PagoTarifa,
            "Cuota de recuperación por servicios prestados", CatalogoIds.TiposRequisito.Accion, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.FichaTecnica,
            "Especificaciones técnicas del producto terminado", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.CertificadoBpm,
            "Certificado de Buenas Prácticas de Manufactura o certificación equivalente del fabricante, legalizado", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.Etiqueta,
            "Etiquetas, empaques e instructivo de uso, o sus proyectos", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.PoderLegal,
            "Poder otorgado al profesional del derecho o poder de representación", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.EscrituraConstitucion,
            "Escritura de constitución autenticada o cotejada", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.CroquisDireccion,
            "Croquis de la dirección exacta del establecimiento", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.VigenciaSolicitada,
            "Vigencia solicitada: 2, 4 o 6 años", CatalogoIds.TiposRequisito.Dato, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.NumeroLicenciaDistribuidor,
            "Número de licencia sanitaria del establecimiento distribuidor", CatalogoIds.TiposRequisito.Dato, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.FormulaCualiCuantitativa,
            "Fórmula cuali-cuantitativa firmada y sellada por el profesional responsable", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.MetodologiaAnalitica,
            "Metodología analítica", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.DescripcionProcesoFabricacion,
            "Descripción del proceso de fabricación", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.ContratoFabricacion,
            "Contrato de fabricación", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.MedidasPrecaucionSeguridad,
            "Medidas de precaución y seguridad para almacenamiento, administración y desecho", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.MonografiaInserto,
            "Monografía e inserto", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.FormulaCualitativaCosmetico,
            "Fórmula cualitativa completa con cantidades de sustancias restringidas", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.ContratoTerceros,
            "Contrato con terceros", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.CertificadoLibreVenta,
            "Certificado de libre venta o exportación del país de origen, legalizado/apostillado", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.DescripcionDispositivo,
            "Descripción del dispositivo, material y uso previsto", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.ClasificacionRiesgo,
            "Clasificación de riesgo del dispositivo médico", CatalogoIds.TiposRequisito.Dato, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.MetodoEsterilizacion,
            "Método de esterilización", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.EstudiosBiocompatibilidad,
            "Estudios de biocompatibilidad y seguridad", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.LicenciaSanitariaFabricante,
            "Licencia sanitaria del establecimiento fabricante nacional", CatalogoIds.TiposRequisito.Dato, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.FormulaAlimento,
            "Fórmula, ingredientes y composición del alimento", CatalogoIds.TiposRequisito.Documento, ct);

        await AgregarRequisitoAsync(CatalogoIds.Requisitos.AnalisisLaboratorio,
            "Análisis fisicoquímico y microbiológico del producto", CatalogoIds.TiposRequisito.Documento, ct);
    }

    private async Task SembrarDocumentosRequisitoAsync(CancellationToken ct)
    {
        await SembrarPlantillaLicenciaAsync(CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento, ct);
        await SembrarPlantillaLicenciaAsync(CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, ct);
        await SembrarPlantillaMedicamentoAsync(ct);
        await SembrarPlantillaCosmeticoAsync(ct);
        await SembrarPlantillaDispositivoAsync(ct);
        await SembrarPlantillaAlimentoAsync(ct);
    }

    private async Task SembrarPlantillaLicenciaAsync(int tipoDocumentoId, CancellationToken ct)
    {
        const int tramite = CatalogoIds.TiposTramite.AltaEstablecimiento;

        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.SolicitudArsa, 1, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.PoderLegal, 2, false, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.EscrituraConstitucion, 3, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.CroquisDireccion, 4, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.PlanosLocal, 5, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.CarneRegencia, 6, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.DeclaracionJurada, 7, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.VigenciaSolicitada, 8, true, ct);
        await AgregarDocumentoRequisitoAsync(tipoDocumentoId, tramite, CatalogoIds.Requisitos.PagoTarifa, 9, true, ct);
    }

    private async Task SembrarPlantillaMedicamentoAsync(CancellationToken ct)
    {
        const int tipo = CatalogoIds.TiposDocumento.RegistroSanitarioProducto;
        const int tramite = CatalogoIds.TiposTramite.AltaProducto;

        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.SolicitudArsa, 1, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.NumeroLicenciaDistribuidor, 2, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FormulaCualiCuantitativa, 3, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.MetodologiaAnalitica, 4, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FichaTecnica, 5, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.DescripcionProcesoFabricacion, 6, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.ContratoFabricacion, 7, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.MedidasPrecaucionSeguridad, 8, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.MonografiaInserto, 9, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.Etiqueta, 10, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.EscrituraConstitucion, 11, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.DeclaracionJurada, 12, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PagoTarifa, 13, true, ct);
    }

    private async Task SembrarPlantillaCosmeticoAsync(CancellationToken ct)
    {
        const int tipo = CatalogoIds.TiposDocumento.RegistroCosmeticoProducto;
        const int tramite = CatalogoIds.TiposTramite.AltaProducto;

        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.SolicitudArsa, 1, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.CertificadoBpm, 2, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PoderLegal, 3, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FormulaCualitativaCosmetico, 4, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FichaTecnica, 5, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.Etiqueta, 6, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.ContratoTerceros, 7, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PagoTarifa, 8, true, ct);
    }

    private async Task SembrarPlantillaDispositivoAsync(CancellationToken ct)
    {
        const int tipo = CatalogoIds.TiposDocumento.RegistroDispositivoMedico;
        const int tramite = CatalogoIds.TiposTramite.AltaProducto;

        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.SolicitudArsa, 1, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PoderLegal, 2, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.EscrituraConstitucion, 3, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.CertificadoLibreVenta, 4, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.CertificadoBpm, 5, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FichaTecnica, 6, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.DescripcionDispositivo, 7, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.ClasificacionRiesgo, 8, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.Etiqueta, 9, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.MetodoEsterilizacion, 10, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.EstudiosBiocompatibilidad, 11, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.DeclaracionJurada, 12, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PagoTarifa, 13, true, ct);
    }

    private async Task SembrarPlantillaAlimentoAsync(CancellationToken ct)
    {
        const int tipo = CatalogoIds.TiposDocumento.RegistroSanitarioAlimento;
        const int tramite = CatalogoIds.TiposTramite.AltaProducto;

        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.SolicitudArsa, 1, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PoderLegal, 2, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.EscrituraConstitucion, 3, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.LicenciaSanitariaFabricante, 4, false, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.CertificadoLibreVenta, 5, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.CertificadoBpm, 6, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FichaTecnica, 7, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.FormulaAlimento, 8, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.Etiqueta, 9, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.AnalisisLaboratorio, 10, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.DeclaracionJurada, 11, true, ct);
        await AgregarDocumentoRequisitoAsync(tipo, tramite, CatalogoIds.Requisitos.PagoTarifa, 12, true, ct);
    }

    private async Task SembrarDependenciasAsync(CancellationToken ct)
    {
        await AgregarDependenciaSiFaltaAsync(
            CatalogoIds.TiposDocumento.RegistroSanitarioProducto,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, ct);

        await AgregarDependenciaSiFaltaAsync(
            CatalogoIds.TiposDocumento.RegistroDispositivoMedico,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto, ct);
    }

    private async Task AgregarDependenciaSiFaltaAsync(
        int tipoDocumentoId, int requiereTipoDocumentoId, CancellationToken ct)
    {
        var existe = await db.DocumentosDependencia.AnyAsync(
            x => x.TipoDocumentoId == tipoDocumentoId
                 && x.RequiereTipoDocumentoId == requiereTipoDocumentoId, ct);

        if (!existe)
        {
            await db.DocumentosDependencia.AddAsync(new DocumentoDependencia
            {
                TipoDocumentoId = tipoDocumentoId,
                RequiereTipoDocumentoId = requiereTipoDocumentoId
            }, ct);
        }
    }

    private async Task SembrarAmbitosDocumentoAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.AmbitosDocumento,
            x => x.AmbitoDocumentoId == CatalogoIds.AmbitosDocumento.Producto, ct,
            () => new AmbitoDocumento { AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Producto, Nombre = "Producto" });

        await AgregarSiFaltaAsync(db.AmbitosDocumento,
            x => x.AmbitoDocumentoId == CatalogoIds.AmbitosDocumento.Establecimiento, ct,
            () => new AmbitoDocumento { AmbitoDocumentoId = CatalogoIds.AmbitosDocumento.Establecimiento, Nombre = "Establecimiento" });
    }

    private async Task SembrarTiposRequisitoAsync(CancellationToken ct)
    {
        await AgregarSiFaltaAsync(db.TiposRequisito,
            x => x.TipoRequisitoId == CatalogoIds.TiposRequisito.Documento, ct,
            () => new TipoRequisito { TipoRequisitoId = CatalogoIds.TiposRequisito.Documento, Nombre = "Documento" });

        await AgregarSiFaltaAsync(db.TiposRequisito,
            x => x.TipoRequisitoId == CatalogoIds.TiposRequisito.Dato, ct,
            () => new TipoRequisito { TipoRequisitoId = CatalogoIds.TiposRequisito.Dato, Nombre = "Dato" });

        await AgregarSiFaltaAsync(db.TiposRequisito,
            x => x.TipoRequisitoId == CatalogoIds.TiposRequisito.Accion, ct,
            () => new TipoRequisito { TipoRequisitoId = CatalogoIds.TiposRequisito.Accion, Nombre = "Acción" });
    }

    private async Task SembrarReglasAsync(CancellationToken ct)
    {
        await AgregarReglaAsync(CatalogoIds.Reglas.LicenciaFarmacia,
            CatalogoIds.TiposDocumento.LicenciaFuncionamientoEstablecimiento,
            tipoEstablecimientoId: CatalogoIds.TiposEstablecimiento.Farmacia, categoriaProductoId: null, ct);

        await AgregarReglaAsync(CatalogoIds.Reglas.LicenciaDrogueria,
            CatalogoIds.TiposDocumento.LicenciaSanitariaProducto,
            tipoEstablecimientoId: CatalogoIds.TiposEstablecimiento.Drogueria, categoriaProductoId: null, ct);

        await AgregarReglaAsync(CatalogoIds.Reglas.RegistroMedicamento,
            CatalogoIds.TiposDocumento.RegistroSanitarioProducto,
            tipoEstablecimientoId: null, categoriaProductoId: CatalogoIds.CategoriasProducto.Medicamento, ct);

        await AgregarReglaAsync(CatalogoIds.Reglas.RegistroCosmetico,
            CatalogoIds.TiposDocumento.RegistroCosmeticoProducto,
            tipoEstablecimientoId: null, categoriaProductoId: CatalogoIds.CategoriasProducto.Cosmetico, ct);

        await AgregarReglaAsync(CatalogoIds.Reglas.RegistroDispositivo,
            CatalogoIds.TiposDocumento.RegistroDispositivoMedico,
            tipoEstablecimientoId: null, categoriaProductoId: CatalogoIds.CategoriasProducto.DispositivoMedico, ct);

        await AgregarReglaAsync(CatalogoIds.Reglas.RegistroAlimento,
            CatalogoIds.TiposDocumento.RegistroSanitarioAlimento,
            tipoEstablecimientoId: null, categoriaProductoId: CatalogoIds.CategoriasProducto.Alimento, ct);
    }

    private async Task AgregarReglaAsync(
        int reglaId, int tipoDocumentoId, int? tipoEstablecimientoId, int? categoriaProductoId, CancellationToken ct)
        => await AgregarSiFaltaAsync(db.ReglasAplicabilidad, x => x.ReglaAplicabilidadId == reglaId, ct,
            () => new ReglaAplicabilidad
            {
                ReglaAplicabilidadId = reglaId,
                TipoDocumentoId = tipoDocumentoId,
                TipoEstablecimientoId = tipoEstablecimientoId,
                CategoriaProductoId = categoriaProductoId
            });

    private async Task AgregarDocumentoRequisitoAsync(
        int tipoDocumentoId, int tipoTramiteId, int requisitoId, int orden, bool obligatorio, CancellationToken ct)
    {
        var existe = await db.DocumentosRequisito.AnyAsync(
            x => x.TipoDocumentoId == tipoDocumentoId
                 && x.TipoTramiteId == tipoTramiteId
                 && x.RequisitoId == requisitoId, ct);

        if (!existe)
        {
            await db.DocumentosRequisito.AddAsync(new DocumentoRequisito
            {
                TipoDocumentoId = tipoDocumentoId,
                TipoTramiteId = tipoTramiteId,
                RequisitoId = requisitoId,
                Obligatorio = obligatorio,
                Orden = orden
            }, ct);
        }
    }

    private async Task AgregarRequisitoAsync(int id, string descripcion, int tipoRequisitoId, CancellationToken ct)
        => await AgregarSiFaltaAsync(db.Requisitos, x => x.RequisitoId == id, ct,
            () => new Requisito
            {
                RequisitoId = id,
                Descripcion = descripcion,
                TipoRequisitoId = tipoRequisitoId,
                Activo = true
            });

    private static async Task AgregarSiFaltaAsync<T>(
        DbSet<T> set, Expression<Func<T, bool>> filtro, CancellationToken ct, Func<T> crear)
        where T : class
    {
        if (!await set.AnyAsync(filtro, ct))
            await set.AddAsync(crear(), ct);
    }
}
