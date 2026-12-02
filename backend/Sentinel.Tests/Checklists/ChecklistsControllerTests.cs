using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Sentinel.API.Controllers.Checklists;
using Sentinel.Application.Features.Checklists.DTOs;
using Sentinel.Application.Features.Checklists.Validators;
using Sentinel.Domain.Constantes;
using Sentinel.Domain.Entities;
using Sentinel.Domain.Enums;
using Sentinel.Infrastructure.Persistence;
using Sentinel.Infrastructure.Repositories;
using Sentinel.Tests.Helpers;
using Sentinel.Tests.Requisitos;

namespace Sentinel.Tests.Checklists;

public class ChecklistsControllerTests
{
    private static readonly DateOnly Hoy = new(2026, 6, 15);
    private static readonly DateTime FechaAnterior = new(2026, 6, 14, 12, 0, 0, DateTimeKind.Utc);

    private readonly Guid _empresaId = Guid.NewGuid();
    private readonly Guid _usuarioId = Guid.NewGuid();

    [Fact]
    public async Task Actualizar_Cumplido_marca_fecha_y_devuelve_204()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(db);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        Assert.IsType<NoContentResult>(result);

        var guardada = await db.ChecklistRequisitos
            .SingleAsync(c => c.ChecklistRequisitoId == fila.ChecklistRequisitoId);
        Assert.Equal(EstadoRequisito.Cumplido, guardada.Estado);
        Assert.NotNull(guardada.FechaCumplimiento);
    }

    [Fact]
    public async Task Actualizar_Pendiente_limpia_la_fecha()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(
            db, estado: EstadoRequisito.Cumplido, fechaCumplimiento: FechaAnterior);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Pendiente });

        Assert.IsType<NoContentResult>(result);

        var guardada = await db.ChecklistRequisitos
            .SingleAsync(c => c.ChecklistRequisitoId == fila.ChecklistRequisitoId);
        Assert.Equal(EstadoRequisito.Pendiente, guardada.Estado);
        Assert.Null(guardada.FechaCumplimiento);
    }

    [Fact]
    public async Task Actualizar_id_inexistente_devuelve_404()
    {
        await using var db = await CrearBaseAsync();

        var result = await CrearController(db).ActualizarChecklistRequisito(
            Guid.NewGuid(),
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Actualizar_requisito_de_otra_empresa_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var ajena = await SembrarRequisitoAsync(db, empresaId: Guid.NewGuid());

        var result = await CrearController(db).ActualizarChecklistRequisito(
            ajena.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Actualizar_documento_emitido_devuelve_409()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(
            db, estadoLicencia: EstadoVencimiento.Vigente);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        var conflict = Assert.IsType<ConflictObjectResult>(result);
        Assert.Equal(409, conflict.StatusCode);
    }

    [Fact]
    public async Task Actualizar_documento_dado_de_baja_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(db, licenciaDadaDeBaja: true);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Actualizar_fila_sin_padre_devuelve_404()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(db, sinPadre: true);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = EstadoRequisito.Cumplido });

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Actualizar_sin_estado_devuelve_400()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(db);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto());

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        var errores = Assert.IsAssignableFrom<IEnumerable<ValidationFailure>>(bad.Value);
        Assert.Contains(errores, e => e.PropertyName == "Estado");
    }

    [Fact]
    public async Task Actualizar_estado_fuera_del_enum_devuelve_400()
    {
        await using var db = await CrearBaseAsync();
        var fila = await SembrarRequisitoAsync(db);

        var result = await CrearController(db).ActualizarChecklistRequisito(
            fila.ChecklistRequisitoId,
            new ActualizarChecklistRequisitoRequestDto { Estado = (EstadoRequisito)99 });

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        var errores = Assert.IsAssignableFrom<IEnumerable<ValidationFailure>>(bad.Value);
        Assert.Contains(errores, e => e.PropertyName == "Estado");
    }

    private async Task<AppDbContext> CrearBaseAsync()
        => DbContextEnMemoria.Crear(new FakeTenant(_empresaId, _usuarioId));

    private ChecklistsController CrearController(AppDbContext db)
        => new(
            new ChecklistRequisitoRepository(db, new RelojFijo(Hoy)),
            new ActualizarChecklistRequisitoValidator());

    private async Task<ChecklistRequisito> SembrarRequisitoAsync(
        AppDbContext db,
        Guid? empresaId = null,
        EstadoRequisito estado = EstadoRequisito.Pendiente,
        DateTime? fechaCumplimiento = null,
        EstadoVencimiento estadoLicencia = EstadoVencimiento.EnTramite,
        bool licenciaDadaDeBaja = false,
        bool sinPadre = false)
    {
        var empresa = empresaId ?? _empresaId;
        Guid? licenciaId = null;

        if (!sinPadre)
        {
            var establecimiento = new Establecimiento
            {
                EstablecimientoId = Guid.NewGuid(),
                EmpresaId = empresa,
                TipoEstablecimientoId = CatalogoIds.TiposEstablecimiento.Farmacia,
                Nombre = "Farmacia Demo",
                Ubicacion = "Tegucigalpa"
            };
            db.Establecimientos.Add(establecimiento);

            var licencia = new LicenciaSanitaria
            {
                LicenciaSanitariaId = Guid.NewGuid(),
                EstablecimientoId = establecimiento.EstablecimientoId,
                EmpresaId = empresa,
                TipoDocumentoId = null,
                Estado = estadoLicencia,
                DadoDeBaja = licenciaDadaDeBaja
            };
            db.Licencias.Add(licencia);
            licenciaId = licencia.LicenciaSanitariaId;
        }

        var fila = new ChecklistRequisito
        {
            ChecklistRequisitoId = Guid.NewGuid(),
            EmpresaId = empresa,
            RequisitoId = CatalogoIds.Requisitos.SolicitudArsa,
            TipoTramiteId = CatalogoIds.TiposTramite.AltaEstablecimiento,
            LicenciaSanitariaId = licenciaId,
            Estado = estado,
            FechaCumplimiento = fechaCumplimiento,
            Orden = 1
        };

        db.ChecklistRequisitos.Add(fila);
        await db.SaveChangesAsync();
        return fila;
    }
}
