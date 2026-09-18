import { useEffect, useRef } from 'react'
import { Volume2, X } from 'lucide-react'
import { languages } from './data'
import type { Phrase } from './engine'

export function VoiceHelp({
  phrase,
  loading,
  onClose,
  onRetry,
}: {
  phrase: Phrase
  loading: boolean
  onClose: () => void
  onRetry: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const language = languages.find((l) => l.id === phrase.languageId)!
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="voice-help-title" onCancel={onClose}>
      <div className="dialog-header">
        <div>
          <span className="eyebrow">ESCUCHAR FRASES</span>
          <h2 id="voice-help-title">Activa una voz de {language.name.toLowerCase()}</h2>
        </div>
        <button className="icon-button" aria-label="Cerrar ayuda de voz" onClick={onClose}>
          <X />
        </button>
      </div>
      <p>
        Este navegador no ofrece una voz de {language.name.toLowerCase()} en este momento. El audio
        de Polyglot utiliza las voces disponibles en tu navegador y sistema.
      </p>
      <h3>En Windows</h3>
      <ol className="voice-steps">
        <li>
          Abre <strong>Configuración → Hora e idioma → Voz</strong>.
        </li>
        <li>
          En <strong>Administrar voces → Agregar voces</strong>, instala{' '}
          <strong>{language.id === 'pt-BR' ? 'Portugués (Brasil)' : language.name}</strong>.
        </li>
        <li>
          Cuando termine, vuelve aquí y pulsa <strong>Volver a comprobar</strong>. Si aún no
          aparece, cierra y vuelve a abrir el navegador o la aplicación que contiene esta página.
        </li>
      </ol>
      <p>
        No necesitas cambiar el idioma de Windows. En otros dispositivos, añade la voz desde las
        opciones de voz o accesibilidad del sistema.
      </p>
      <a
        className="text-button"
        href="https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices"
        target="_blank"
        rel="noreferrer"
      >
        Ver instrucciones de Microsoft
      </a>
      {loading && <p role="status">Comprobando voces disponibles…</p>}
      <div className="dialog-actions">
        <button className="secondary" onClick={onClose}>
          Cerrar
        </button>
        <button className="primary" disabled={loading} onClick={onRetry}>
          <Volume2 /> Volver a comprobar
        </button>
      </div>
    </dialog>
  )
}
