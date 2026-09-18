import { useEffect, useRef, useState } from 'react'
import type { Phrase } from './engine'

export function LearningSettings({
  language,
  limit,
  onClose,
  onSave,
}: {
  language: string
  limit: number
  onClose: () => void
  onSave: (limit: number) => boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState(String(limit))
  const [error, setError] = useState('')
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="settings-title" onCancel={onClose}>
      <span className="eyebrow">TU RITMO · {language}</span>
      <h2 id="settings-title">Un ritmo que puedas mantener</h2>
      <p>
        Elige cuántas frases nuevas introducir al día en este idioma. Los repasos pendientes siguen
        disponibles.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const n = Number(value)
          if (!value.trim() || !Number.isInteger(n) || n < 0 || n > 20) {
            setError('Elige un número entero entre 0 y 20.')
            return
          }
          if (!onSave(n)) setError('No se pudo guardar. Revisa el aviso de almacenamiento.')
        }}
      >
        <label>
          Frases nuevas al día
          <input
            type="number"
            min="0"
            max="20"
            step="1"
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
        </label>
        <p className="settings-note">
          0 deja únicamente repasos y frases que ya empezaste. El límite se renueva a medianoche,
          según la hora de tu dispositivo.
        </p>
        <p className="settings-note">
          Al guardar, se cierra la sesión de estudio actual para aplicar el nuevo ritmo. Tus
          respuestas y frases ya presentadas se conservan.
        </p>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="primary" type="submit">
            Guardar ritmo
          </button>
        </div>
      </form>
    </dialog>
  )
}

export function DeletePhraseDialog({
  phrase,
  onClose,
  onConfirm,
}: {
  phrase: Phrase
  onClose: () => void
  onConfirm: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="delete-title" onCancel={onClose}>
      <h2 id="delete-title">¿Eliminar esta frase?</h2>
      <blockquote>{phrase.text}</blockquote>
      <p>
        Dejará de aparecer en la biblioteca y en las sesiones. Su historial se conserva para no
        alterar tus estadísticas ni el límite de hoy.
      </p>
      <div className="dialog-actions">
        <button className="secondary" onClick={onClose}>
          Cancelar
        </button>
        <button className="primary danger" onClick={onConfirm}>
          Eliminar frase
        </button>
      </div>
    </dialog>
  )
}
