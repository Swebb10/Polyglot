import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Volume2 } from 'lucide-react'
import type { AppState, Phrase } from './engine'
import { recordingStore, audioExtension, type VoiceRecording } from './recordings'
import { useVoiceRecorder } from './useVoiceRecorder'
import { useListeningAudio } from './useListeningAudio'
import { VoiceHelp } from './VoiceHelp'
import './Dialogues.css'
import './Pronunciation.css'

function RecordingAudio({
  blob,
  name,
  onPlay,
}: {
  blob: Blob
  name: string
  onPlay: (audio: HTMLAudioElement) => void
}) {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const next = URL.createObjectURL(blob)
    const element = player.current
    if (element) element.src = next
    return () => {
      element?.pause()
      URL.revokeObjectURL(next)
    }
  }, [blob])
  return (
    <audio
      ref={player}
      controls
      preload="metadata"
      aria-label={name}
      onPlay={(event) => onPlay(event.currentTarget)}
    />
  )
}

export function Pronunciation({
  state,
  personalPhrase,
}: {
  state: AppState
  personalPhrase?: Phrase | null
}) {
  const phrases = [
    ...(personalPhrase?.languageId === state.languageId ? [personalPhrase] : []),
    ...state.phrases,
  ].filter((phrase) => phrase.languageId === state.languageId && !phrase.archived)
  const [phraseId, setPhraseId] = useState(phrases[0]?.id ?? '')
  const phrase = phrases.find((item) => item.id === phraseId) ?? phrases[0]
  const [records, setRecords] = useState<VoiceRecording[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [notes, setNotes] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [reference, setReference] = useState<Phrase | null>(null)
  const [recordedPhrase, setRecordedPhrase] = useState<Phrase | null>(null)
  const [rate, setRate] = useState(0.85)
  const root = useRef<HTMLElement>(null)
  const audio = useListeningAudio(state.languageId)
  const recorder = useVoiceRecorder()
  const busy = recorder.status !== 'idle'
  useEffect(() => {
    let alive = true
    recordingStore
      .list(state.languageId)
      .then((items) => {
        if (alive) {
          setRecords(items)
          setLoading(false)
        }
      })
      .catch(() => {
        if (alive) {
          setError('No se pudieron leer tus grabaciones. Recarga para intentarlo de nuevo.')
          setLoading(false)
        }
      })
    return () => {
      alive = false
    }
  }, [state.languageId])
  function pauseRecordings(except?: HTMLAudioElement) {
    root.current?.querySelectorAll('audio').forEach((player) => {
      if (player !== except) player.pause()
    })
  }
  function playReference(target: Phrase) {
    pauseRecordings()
    setReference(target)
    void audio.play(target.text, rate)
  }
  async function save() {
    if (!recorder.draft || !recordedPhrase || saving) return
    setSaving(true)
    setError('')
    const record: VoiceRecording = {
      id: crypto.randomUUID(),
      phraseId: recordedPhrase.id,
      languageId: recordedPhrase.languageId,
      text: recordedPhrase.text,
      translation: recordedPhrase.translation,
      createdAt: new Date().toISOString(),
      duration: recorder.draft.duration,
      audio: recorder.draft.audio,
      notes,
    }
    try {
      await recordingStore.save(record)
      setRecords((previous) => [record, ...previous])
      recorder.discard()
      setNotes('')
      setMessage('Grabación guardada en este navegador.')
    } catch {
      setError(
        'No se pudo guardar. Tu intento sigue disponible: descárgalo antes de salir o libera espacio y vuelve a intentarlo.',
      )
    } finally {
      setSaving(false)
    }
  }
  function download(blob: Blob, id: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `polyglot-voz-${id}.${audioExtension(blob.type)}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function remove(id: string) {
    setSaving(true)
    try {
      await recordingStore.remove(id)
      setRecords((previous) => previous.filter((record) => record.id !== id))
      setDeleting(null)
      setMessage('Grabación eliminada.')
    } catch {
      setError('No se pudo eliminar la grabación. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }
  return (
    <section ref={root} className="dialogues dialogue-workspace pronunciation">
      <div className="dialogue-intro">
        <span className="eyebrow">ESCUCHA · GRABA · COMPARA</span>
        <h2>Escucha cómo vas cambiando</h2>
        <p>
          Imita una frase y compara tu voz con el modelo. Fíjate en los sonidos, las pausas y la
          entonación. Guarda varios intentos para volver a escucharlos otro día.
        </p>
        <p className="dialogue-muted">
          Modelo con voz sintética del dispositivo. La comparación es personal, sin puntuación
          automática.
        </p>
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {phrase ? (
        <>
          <div className="dialogue-panel">
            <label>
              Frase para practicar
              <select
                value={phrase.id}
                disabled={busy || !!recorder.draft || saving}
                onChange={(event) => {
                  audio.stop()
                  pauseRecordings()
                  setPhraseId(event.target.value)
                }}
              >
                {phrases.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.text}
                  </option>
                ))}
              </select>
            </label>
            <h3 lang={phrase.languageId} className="dialogue-original">
              {phrase.text}
            </h3>
            <p>{phrase.translation}</p>
            <div className="pronunciation-actions">
              <button className="secondary" disabled={busy} onClick={() => playReference(phrase)}>
                <Volume2 size={18} /> Escuchar modelo
              </button>
              <label>
                Velocidad del modelo
                <select
                  value={rate}
                  disabled={busy}
                  onChange={(event) => {
                    audio.stop()
                    setRate(Number(event.target.value))
                  }}
                >
                  <option value={0.85}>Pausada</option>
                  <option value={1}>Normal</option>
                </select>
              </label>
              {audio.status !== 'idle' && (
                <button className="text-button" onClick={audio.stop}>
                  Detener modelo
                </button>
              )}
            </div>
          </div>
          <div className="dialogue-panel pronunciation-capture">
            <h3>Tu turno</h3>
            <p>
              Lee despacio, conserva las pausas y prueba de nuevo cuando quieras. Máximo 60 segundos
              por intento.
            </p>
            {!recorder.draft && recorder.status === 'idle' && (
              <button
                className="primary"
                disabled={saving}
                onClick={() => {
                  audio.stop()
                  pauseRecordings()
                  setRecordedPhrase({ ...phrase })
                  setMessage('')
                  void recorder.start()
                }}
              >
                <Mic size={18} /> Grabar mi voz
              </button>
            )}
            {recorder.status === 'requesting' && (
              <>
                <p role="status">Esperando permiso para usar el micrófono…</p>
                <button className="secondary" onClick={recorder.cancel}>
                  Cancelar solicitud
                </button>
              </>
            )}
            {recorder.status === 'recording' && (
              <>
                <p role="status">Grabando · {recorder.seconds} / 60 s</p>
                <button className="primary" onClick={recorder.stop}>
                  <Square size={18} /> Detener grabación
                </button>
              </>
            )}
            {recorder.status === 'stopping' && <p role="status">Preparando tu audio…</p>}
            {recorder.error && <p role="alert">{recorder.error}</p>}
            {recorder.draft && (
              <div>
                <h4>Tu intento · {Math.max(1, Math.round(recorder.draft.duration))} s</h4>
                <RecordingAudio
                  blob={recorder.draft.audio}
                  name="Escuchar mi intento"
                  onPlay={(player) => {
                    audio.stop()
                    pauseRecordings(player)
                  }}
                />
                <p>
                  Escucha el modelo y luego tu grabación. ¿Se entienden las palabras? ¿Dónde haces
                  pausas? ¿Cómo sube o baja tu voz?
                </p>
                <label>
                  Notas de este intento
                  <textarea
                    maxLength={2000}
                    rows={3}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Qué me salió mejor y qué quiero volver a practicar…"
                  />
                </label>
                <div className="pronunciation-actions">
                  <button className="primary" disabled={saving} onClick={save}>
                    {saving ? 'Guardando…' : 'Guardar grabación'}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => download(recorder.draft!.audio, 'intento')}
                  >
                    Descargar intento
                  </button>
                  <button
                    className="text-button"
                    disabled={saving}
                    onClick={() => {
                      pauseRecordings()
                      recorder.discard()
                      setNotes('')
                    }}
                  >
                    Descartar intento
                  </button>
                </div>
                <p className="dialogue-muted">
                  Este intento aún no está guardado. Guárdalo o descárgalo antes de salir.
                </p>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="dialogue-panel">
          <h3>Añade una frase para empezar</h3>
          <p>Ve a Biblioteca y añade una frase en este idioma. Después podrás practicarla aquí.</p>
        </div>
      )}
      {audio.error && <p role="alert">{audio.error}</p>}
      <div className="dialogue-tip">
        <strong>Tus grabaciones se quedan aquí</strong>
        <p>
          Se guardan en este navegador, sin enviarlas a un servidor. No se incluyen en «Exportar mi
          progreso» ni se sincronizan con otro dispositivo. Descarga los audios que quieras
          conservar; borrar los datos del sitio también elimina las grabaciones.
        </p>
      </div>
      <h2>Mis grabaciones · {records.length}</h2>
      {loading ? (
        <p role="status">Cargando grabaciones…</p>
      ) : (
        !records.length && <p>Tus intentos guardados aparecerán aquí con su fecha y notas.</p>
      )}
      <div className="dialogue-lines">
        {records.map((record) => (
          <article className="dialogue-panel" key={record.id}>
            <p className="dialogue-muted">
              {new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(
                new Date(record.createdAt),
              )}{' '}
              · {Math.max(1, Math.round(record.duration))} s
            </p>
            <h3 lang={record.languageId}>{record.text}</h3>
            <p>{record.translation}</p>
            <RecordingAudio
              blob={record.audio}
              name={`Mi grabación de ${record.text}`}
              onPlay={(player) => {
                if (busy) player.pause()
                else {
                  audio.stop()
                  pauseRecordings(player)
                }
              }}
            />
            {record.notes && <p className="dialogue-answer">{record.notes}</p>}
            <div className="pronunciation-actions">
              <button
                className="text-button"
                disabled={busy}
                onClick={() =>
                  playReference({
                    id: record.phraseId,
                    languageId: record.languageId,
                    text: record.text,
                    translation: record.translation,
                    context: '',
                    tags: [],
                    source: 'personal',
                    archived: false,
                    createdAt: record.createdAt,
                  })
                }
              >
                <Volume2 size={17} /> Comparar con el modelo
              </button>
              <button className="secondary" onClick={() => download(record.audio, record.id)}>
                Descargar audio
              </button>
              <button
                className="text-button"
                disabled={saving}
                onClick={() => setDeleting(record.id)}
              >
                Eliminar grabación
              </button>
            </div>
            {deleting === record.id && (
              <div className="dialogue-tip">
                <p>¿Eliminar esta grabación y sus notas? Esta acción no se puede deshacer.</p>
                <div className="pronunciation-actions">
                  <button className="secondary" disabled={saving} onClick={() => setDeleting(null)}>
                    Cancelar
                  </button>
                  <button
                    className="primary danger"
                    disabled={saving}
                    onClick={() => remove(record.id)}
                  >
                    Sí, eliminar grabación
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
      {audio.missingVoice && reference && (
        <VoiceHelp
          phrase={reference}
          loading={audio.status === 'loading'}
          onClose={audio.closeHelp}
          onRetry={() => playReference(reference)}
        />
      )}
    </section>
  )
}
