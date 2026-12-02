import { useState } from 'react'
import type { ReactElement } from 'react'
import { ApiError } from '@/shared/api/errors'
import { useFetch } from '@/shared/api/useFetch'
import { formatearFecha } from '@/shared/lib/fechas'
import { Button } from '@/shared/ui/Button'
import { EstadoBadge } from '@/shared/ui/EstadoBadge'
import { Modal } from '@/shared/ui/Modal'
import { Spinner } from '@/shared/ui/Spinner'
import {
  darDeBajaDocumento,
  registrarEmision,
  urlDocumento,
  verificarDocumento,
} from './api'
import { documentoSchema } from './schemas'
import type { Documento, DocumentoOrigen, EmisionForm } from './schemas'
import { FormularioEmision } from './FormularioEmision'

export type { DocumentoOrigen }

type Props = {
  origen: DocumentoOrigen
  id: string
  onCambio?: () => void
  actualizacion?: Documento
}

type ModalAbierto = 'emision' | 'verificacion' | 'sin-documento' | 'baja'
type CambioLocal = {
  url: string
  documento?: Documento
  aviso?: string
}

export function DocumentoPanel({ origen, id, onCambio, actualizacion }: Props): ReactElement {
  const url = urlDocumento(origen, id)
  const { data, loading, error, reload } = useFetch<Documento>(url, documentoSchema)
  const [cambio, setCambio] = useState<CambioLocal | null>(null)
  const [modal, setModal] = useState<ModalAbierto | null>(null)
  const [procesando, setProcesando] = useState(false)
  const [errorAccion, setErrorAccion] = useState<string | null>(null)

  const local = cambio?.url === url ? cambio : null
  const documento = local?.documento ?? actualizacion ?? data
  const aviso = local?.aviso ?? null
  const titulo = origen === 'registro' ? 'Registro sanitario' : 'Licencia sanitaria'
  const entidad = origen === 'registro' ? 'producto' : 'establecimiento'

  function abrir(cual: ModalAbierto) {
    setErrorAccion(null)
    setModal(cual)
  }

  function aplicar(documento: Documento, mensaje: string) {
    setCambio({ url, documento, aviso: mensaje })
    setModal(null)
    setErrorAccion(null)
    onCambio?.()
  }

  async function guardarEmision(datos: EmisionForm) {
    const verificacion = modal === 'verificacion'
    const actualizado = verificacion
      ? await verificarDocumento(origen, id, { tieneDocumento: true, ...datos })
      : await registrarEmision(origen, id, datos)
    aplicar(actualizado, verificacion ? 'Documento verificado.' : 'Emisión guardada.')
  }

  async function marcarSinDocumento() {
    setProcesando(true)
    setErrorAccion(null)
    try {
      const actualizado = await verificarDocumento(origen, id, { tieneDocumento: false })
      aplicar(actualizado, 'El documento pasó a En trámite y se creó su checklist.')
    } catch (err) {
      setErrorAccion(
        err instanceof ApiError ? err.message : 'No se pudo actualizar el documento.',
      )
    } finally {
      setProcesando(false)
    }
  }

  async function confirmarBaja() {
    setProcesando(true)
    setErrorAccion(null)
    try {
      await darDeBajaDocumento(origen, id)
      setCambio(null)
      setModal(null)
      reload()
      onCambio?.()
    } catch (err) {
      setErrorAccion(
        err instanceof ApiError ? err.message : 'No se pudo dar de baja el documento.',
      )
    } finally {
      setProcesando(false)
    }
  }

  if (!documento) {
    if (loading) {
      return (
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <Spinner />
        </section>
      )
    }
    if (error?.status === 404) {
      return (
        <SinDocumento
          titulo={titulo}
          mensaje={`Este ${entidad} no tiene ${titulo.toLowerCase()}.`}
        />
      )
    }
    return (
      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <p className="text-sm text-red-600">
          {error?.message ?? 'No se pudo cargar el documento.'}
        </p>
        <Button type="button" variant="secondary" className="mt-3" onClick={reload}>
          Reintentar
        </Button>
      </section>
    )
  }

  const verificando =
    documento.estado === 'NoVerificado' || documento.requiereVerificacion
  // Emitido (Vigente, Por vencer o Vencido): se puede corregir la emisión o reiniciar el documento.
  const emitido = !verificando && documento.estado !== 'EnTramite'
  const tipo = documento.tipoDocumento
  const datos: Array<[string, string]> = [
    ['Documento', tipo ? `${tipo.nombre} (${tipo.codigo})` : '—'],
    ['Autoridad emisora', tipo?.autoridadEmisora ?? '—'],
    ['Número', documento.numero ?? '—'],
    [
      'Emisión',
      documento.fechaEmision ? formatearFecha(documento.fechaEmision) : '—',
    ],
    [
      'Vencimiento',
      documento.fechaVencimiento ? formatearFecha(documento.fechaVencimiento) : '—',
    ],
    ['Vigencia', tipo ? `${tipo.vigenciaMeses} meses` : '—'],
    ['Días para vencer', textoDias(documento.diasParaVencer)],
    ['Checklist', documento.tieneChecklist ? 'Con checklist' : 'Sin checklist'],
    ['Verificación', documento.requiereVerificacion ? 'Pendiente' : 'Resuelta'],
  ]

  return (
    <section className="flex flex-col rounded-2xl border border-line bg-white shadow-card">
      <div className="border-b border-line/80 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="border-l-4 border-brand-600 pl-3 font-display text-lg font-semibold tracking-tight text-ink">
              {titulo}
            </h2>
          </div>
          <EstadoBadge estado={documento.estado} />
        </div>
      </div>

      <dl className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {datos.map(([etiqueta, valor]) => (
          <Dato key={etiqueta} etiqueta={etiqueta} valor={valor} />
        ))}
      </dl>

      {aviso && (
        <p
          role="status"
          className="mx-5 mb-5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-sm text-brand-800"
        >
          {aviso}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t border-line/80 p-5">
        {verificando && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">¿El {entidad} ya cuenta con este documento?</p>
            <p className="mt-1">
              Si aún no lo tiene, pasará a En trámite y se creará su checklist.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" onClick={() => abrir('verificacion')}>
                Ya lo tiene
              </Button>
              <Button type="button" variant="secondary" onClick={() => abrir('sin-documento')}>
                Aún no lo tiene
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {emitido && (
            <Button type="button" variant="secondary" onClick={() => abrir('emision')}>
              {documento.numero ? 'Corregir emisión' : 'Registrar emisión'}
            </Button>
          )}
          {emitido && (
            <Button type="button" variant="danger" onClick={() => abrir('baja')}>
              Reiniciar documento
            </Button>
          )}
        </div>
      </div>

      <Modal
        abierto={modal === 'emision' || modal === 'verificacion'}
        titulo={
          modal === 'verificacion'
            ? 'Verificar documento'
            : documento.numero
              ? 'Corregir emisión'
              : 'Registrar emisión'
        }
        onCerrar={() => setModal(null)}
      >
        {modal === 'verificacion' && (
          <p className="mb-3 text-sm text-ink-soft">
            Registra el número y la fecha de emisión que aparecen en el documento.
          </p>
        )}
        <FormularioEmision
          inicial={{
            numero: documento.numero ?? '',
            fechaEmision: documento.fechaEmision ?? '',
          }}
          textoGuardar={modal === 'verificacion' ? 'Verificar' : 'Guardar'}
          onGuardar={guardarEmision}
          onCancelar={() => setModal(null)}
        />
      </Modal>

      <ModalConfirmacion
        abierto={modal === 'sin-documento'}
        titulo="Aún no tiene el documento"
        mensaje="El documento pasará a En trámite y se creará su checklist."
        textoConfirmar="Sí, aún no lo tiene"
        procesando={procesando}
        error={errorAccion}
        onConfirmar={marcarSinDocumento}
        onCerrar={() => {
          if (!procesando) setModal(null)
        }}
      />

      <ModalConfirmacion
        abierto={modal === 'baja'}
        titulo="Reiniciar el documento"
        mensaje={`El documento volverá a No verificado y podrás indicar de nuevo si ya lo tienes. Se borrarán su número, fechas y checklist. El ${entidad} no se da de baja.`}
        textoConfirmar="Reiniciar"
        variante="danger"
        procesando={procesando}
        error={errorAccion}
        onConfirmar={confirmarBaja}
        onCerrar={() => {
          if (!procesando) setModal(null)
        }}
      />
    </section>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }): ReactElement {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-soft/80">
        {etiqueta}
      </dt>
      <dd className="mt-0.5 text-sm text-ink">{valor}</dd>
    </div>
  )
}

function textoDias(dias: number | null): string {
  if (dias === null) return '—'
  if (dias < 0) {
    const abs = Math.abs(dias)
    return `Venció hace ${abs} día${abs === 1 ? '' : 's'}`
  }
  if (dias === 0) return 'Vence hoy'
  return `Vence en ${dias} día${dias === 1 ? '' : 's'}`
}

function SinDocumento({
  titulo,
  mensaje,
}: {
  titulo: string
  mensaje: string
}): ReactElement {
  return (
    <section className="rounded-2xl border border-dashed border-line bg-white p-5">
      <h2 className="border-l-4 border-brand-200 pl-3 font-display text-lg font-semibold tracking-tight text-ink">
        {titulo}
      </h2>
      <p className="mt-2 pl-4 text-sm text-ink-soft">{mensaje}</p>
    </section>
  )
}

function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  variante = 'primary',
  procesando,
  error,
  onConfirmar,
  onCerrar,
}: {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar: string
  variante?: 'primary' | 'danger'
  procesando: boolean
  error: string | null
  onConfirmar: () => void
  onCerrar: () => void
}): ReactElement {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCerrar}>
      <p className="text-sm leading-6 text-ink-soft">{mensaje}</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCerrar} disabled={procesando}>
          Cancelar
        </Button>
        <Button type="button" variant={variante} onClick={onConfirmar} disabled={procesando}>
          {procesando ? 'Guardando…' : textoConfirmar}
        </Button>
      </div>
    </Modal>
  )
}
