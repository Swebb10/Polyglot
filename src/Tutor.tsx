import { useEffect, useRef, useState } from 'react'
import { Mic, Send, Volume2 } from 'lucide-react'
import {
  tutorScenarios,
  tutorLanguages,
  type TutorScenario,
  type TutorLanguageId,
  type SpeechLanguage,
} from '../shared/tutor'
import { LocalTutorClient, decodeRecording } from './localTutorClient'
import { MODEL_CACHE, type LocalMessage } from './localTutorProtocol'
import { useVoiceRecorder } from './useVoiceRecorder'
import { useListeningAudio } from './useListeningAudio'
import './Dialogues.css'
import './Tutor.css'

export function Tutor({ languageId }: { languageId: string }) {
  const language = tutorLanguages[languageId as TutorLanguageId]
  const [scenario, setScenario] = useState<TutorScenario>('introductions')
  const [messages, setMessages] = useState<LocalMessage[]>([])
  const [review, setReview] = useState('')
  const [draft, setDraft] = useState('')
  const [ready, setReady] = useState(false)
  const [voiceReady, setVoiceReady] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [consent, setConsent] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [voiceLanguage, setVoiceLanguage] = useState<SpeechLanguage>(language.speech)
  const [readingLanguage, setReadingLanguage] = useState(languageId)
  const recorder = useVoiceRecorder(30)
  const speech = useListeningAudio(readingLanguage, true)
  const client = useRef<LocalTutorClient | null>(null)
  const generation = useRef(0)
  const lock = useRef(false)
  const controls = useRef({ cancelRecording: recorder.cancel, stopSpeech: speech.stop })
  useEffect(() => {
    controls.current = { cancelRecording: recorder.cancel, stopSpeech: speech.stop }
  })
  const supported =
    typeof WebAssembly !== 'undefined' && typeof Worker !== 'undefined' && window.isSecureContext
  const recording = recorder.status !== 'idle'

  function disposeWorker() {
    generation.current++
    client.current?.dispose()
    client.current = null
  }
  function release() {
    disposeWorker()
    lock.current = false
    setBusy('')
    setReady(false)
    setVoiceReady(false)
    controls.current.cancelRecording()
    controls.current.stopSpeech()
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) release()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', release)
    return () => {
      disposeWorker()
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', release)
    }
  }, [])

  async function work(
    label: string,
    operation: (engine: LocalTutorClient, token: number) => Promise<void>,
  ) {
    if (lock.current) return
    lock.current = true
    const token = generation.current
    setBusy(label)
    setError('')
    try {
      client.current ??= new LocalTutorClient()
      await operation(client.current, token)
    } catch (cause) {
      if (token !== generation.current) return
      release()
      setError(cause instanceof Error ? cause.message : 'No se pudo completar la operación local.')
    } finally {
      if (token === generation.current) {
        lock.current = false
        setBusy('')
      }
    }
  }
  function load(kind: 'chat' | 'voice') {
    if (!consent || !supported) return
    void work('Preparando archivos…', async (engine, token) => {
      await engine.request({ action: 'load', kind }, (text) => {
        if (token === generation.current) setBusy(text)
      })
      if (token !== generation.current) return
      if (kind === 'voice') setVoiceReady(true)
      else setReady(true)
    })
  }
  function reply(text?: string, isReview = false) {
    if (!ready || recording || recorder.draft || review || (text !== undefined && !text.trim()))
      return
    speech.stop()
    const next: LocalMessage[] = text
      ? [...messages, { role: 'user', content: text.trim().slice(0, 500) }]
      : messages
    void work(
      isReview
        ? 'Revisando los últimos turnos en este dispositivo…'
        : 'El tutor está pensando en este dispositivo…',
      async (engine, token) => {
        const answer = await engine.request({
          action: 'reply',
          messages: next,
          scenario,
          languageId: languageId as TutorLanguageId,
          review: isReview,
        })
        if (token !== generation.current) return
        if (isReview) setReview(answer)
        else {
          setMessages([...next, { role: 'assistant', content: answer }])
          setDraft('')
        }
      },
    )
  }
  function transcribe() {
    if (!voiceReady || !recorder.draft) return
    const audio = recorder.draft.audio
    void work('Transcribiendo tu grabación en este dispositivo…', async (engine, token) => {
      const samples = await decodeRecording(audio)
      if (token !== generation.current) return
      const text = await engine.request({ action: 'transcribe', samples, language: voiceLanguage })
      if (token !== generation.current) return
      setDraft(text.slice(0, 500))
      recorder.discard()
    })
  }
  function download() {
    const text = [
      `Polyglot · Tutor local · ${tutorScenarios.find((item) => item.id === scenario)!.title}`,
      ...messages.map(
        (message) => `${message.role === 'user' ? 'Tú' : 'Tutor IA'}: ${message.content}`,
      ),
      review ? `Revisión sugerida por IA (últimos turnos):\n${review}` : '',
    ].join('\n\n')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'polyglot-tutor-local.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function deleteModels() {
    release()
    setConfirmDelete(false)
    try {
      await caches.delete(MODEL_CACHE)
      setError(
        'Archivos del tutor eliminados de este navegador. Tu progreso de estudio se conserva.',
      )
    } catch {
      setError(
        'No se pudo borrar la caché del tutor. Puedes gestionarla en los datos del sitio del navegador.',
      )
    }
  }

  return (
    <section className="dialogues dialogue-workspace tutor">
      <div className="dialogue-intro">
        <span className="eyebrow">IA EN TU DISPOSITIVO · SIN API DE PAGO</span>
        <h2>Practica a tu ritmo</h2>
        <p>
          Escribe o graba una frase, revisa lo que dijiste y escucha la respuesta. Tu celular
          funciona por su cuenta: no necesita tu PC encendida.
        </p>
      </div>
      <div className="dialogue-panel tutor-setup">
        <h3>{ready ? 'Tutor local preparado' : 'Prepara el tutor en este dispositivo'}</h3>
        <p>
          Descarga inicial: aproximadamente 550 MB para conversar y 50 MB adicionales para
          transcribir voz. Usa Wi-Fi. Los archivos se reutilizan mientras el navegador conserve la
          caché.
        </p>
        <p>
          Sin cuenta, clave ni cobros por mensajes. El procesamiento usa memoria y batería; en
          algunos celulares puede ser lento o no caber. Es un modelo pequeño: sus respuestas y
          correcciones pueden equivocarse.
        </p>
        {!supported && (
          <p role="alert" className="error">
            Este navegador no ofrece las funciones necesarias. Abre Polyglot con HTTPS en una
            versión actual de Chrome.
          </p>
        )}
        <label className="tutor-consent">
          <input
            type="checkbox"
            checked={consent}
            disabled={!!busy || ready || voiceReady}
            onChange={(event) => setConsent(event.target.checked)}
          />
          Acepto descargar los modelos gratuitos y usar los recursos de este dispositivo.
        </label>
        <div className="tutor-controls">
          <button
            className="primary"
            disabled={!supported || !consent || ready || !!busy}
            onClick={() => load('chat')}
          >
            {ready ? 'Chat preparado' : 'Cargar tutor local'}
          </button>
          <button
            className="secondary"
            disabled={!ready || voiceReady || !!busy}
            onClick={() => load('voice')}
          >
            {voiceReady ? 'Dictado preparado' : 'Preparar dictado local (+50 MB)'}
          </button>
          {(ready || voiceReady || busy) && (
            <button className="text-button" onClick={release}>
              {busy ? 'Cancelar operación' : 'Liberar memoria'}
            </button>
          )}
        </div>
        {busy && <p role="status">{busy} Puedes cancelar si tarda demasiado.</p>}
        <details>
          <summary>Privacidad y almacenamiento</summary>
          <p>
            Se descargan archivos públicos desde Hugging Face y el motor desde jsDelivr. Tu
            conversación y audio se procesan en este dispositivo, sin enviarse a una API. La lectura
            usa únicamente voces locales instaladas.
          </p>
          <p>
            La conversación permanece en esta pantalla: descárgala antes de salir. Cambiar de
            pestaña libera la memoria; al regresar, vuelve a cargar los modelos. Esto no garantiza
            abrir la web sin conexión.
          </p>
          <button
            className="text-button"
            disabled={!!busy || recording}
            onClick={() => setConfirmDelete(true)}
          >
            Borrar modelos descargados
          </button>
          {confirmDelete && (
            <div>
              <p>¿Eliminar los archivos del tutor? Tendrás que descargarlos otra vez.</p>
              <button className="secondary" onClick={() => setConfirmDelete(false)}>
                Conservar archivos
              </button>
              <button className="text-button" onClick={() => void deleteModels()}>
                Sí, borrar modelos
              </button>
            </div>
          )}
        </details>
      </div>
      {(error || recorder.error || speech.error || speech.missingVoice) && (
        <p className="error" role="alert">
          {error ||
            recorder.error ||
            speech.error ||
            'No hay una voz local instalada para este idioma. Instálala en los ajustes de voz del dispositivo y vuelve a pulsar Escuchar. Puedes seguir usando el texto.'}
        </p>
      )}
      <div className="dialogue-panel">
        <label>
          Situación
          <select
            aria-label="Situación"
            disabled={messages.length > 0 || !!busy || recording}
            value={scenario}
            onChange={(event) => setScenario(event.target.value as TutorScenario)}
          >
            {tutorScenarios.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <p>{tutorScenarios.find((item) => item.id === scenario)!.description}</p>
        {!messages.length && (
          <button
            className="primary"
            disabled={!ready || !!busy || recording || !!recorder.draft}
            onClick={() => reply()}
          >
            Iniciar conversación
          </button>
        )}
        <label>
          Idioma de lectura
          <select
            aria-label="Idioma de lectura"
            value={readingLanguage}
            onChange={(event) => {
              speech.stop()
              setReadingLanguage(event.target.value)
            }}
          >
            <option value={languageId}>{language.name}</option>
            <option value="es-ES">Español</option>
          </select>
        </label>
        {speech.status !== 'idle' && (
          <button className="secondary" onClick={speech.stop}>
            Detener audio
          </button>
        )}
        <ol className="tutor-messages" aria-label="Conversación">
          {messages.map((message, index) => (
            <li key={index} className={message.role}>
              <strong>{message.role === 'user' ? 'Tú' : 'Tutor IA'}</strong>
              <p>{message.content}</p>
              {message.role === 'assistant' && (
                <button
                  className="text-button"
                  disabled={recording}
                  onClick={() => void speech.play(message.content, 0.85)}
                >
                  <Volume2 size={16} /> Escuchar respuesta
                </button>
              )}
            </li>
          ))}
        </ol>
        {!review && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              reply(draft)
            }}
          >
            <label>
              Tu mensaje
              <textarea
                aria-label="Tu mensaje"
                rows={3}
                maxLength={500}
                value={draft}
                disabled={!!busy || recording}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={`Escribe en ${language.name} o pide ayuda en español…`}
              />
            </label>
            <small>Después de dictar, comprueba el texto antes de enviarlo.</small>
            <div className="tutor-controls">
              <button
                className="primary"
                disabled={!ready || !!busy || recording || !!recorder.draft || !draft.trim()}
              >
                <Send size={16} /> Enviar mensaje
              </button>
              <button
                type="button"
                className="text-button"
                disabled={!ready || !!busy || recording || !!recorder.draft || !messages.length}
                onClick={() =>
                  reply(
                    `Explícame tu última pregunta en español y dame un ejemplo sencillo en ${language.name}.`,
                  )
                }
              >
                Ayuda en español
              </button>
            </div>
          </form>
        )}
        {!review && (
          <div className="tutor-dictation">
            <h3>Hablar por turnos</h3>
            <label>
              Idioma que vas a hablar
              <select
                aria-label="Idioma que vas a hablar"
                value={voiceLanguage}
                disabled={recording || !!busy || !!recorder.draft}
                onChange={(event) => setVoiceLanguage(event.target.value as SpeechLanguage)}
              >
                <option value={language.speech}>{language.name}</option>
                <option value="spanish">Español</option>
              </select>
            </label>
            <div className="tutor-controls">
              {recorder.status === 'idle' && !recorder.draft && (
                <button
                  className="secondary"
                  disabled={!voiceReady || !ready || !!busy}
                  onClick={() => {
                    speech.stop()
                    void recorder.start()
                  }}
                >
                  <Mic size={16} /> Grabar mensaje
                </button>
              )}
              {recorder.status === 'requesting' && (
                <button className="secondary" onClick={recorder.cancel}>
                  Cancelar micrófono
                </button>
              )}
              {recorder.status === 'recording' && (
                <>
                  <span role="status">Grabando · {recorder.seconds} / 30 s</span>
                  <button className="secondary" onClick={recorder.stop}>
                    Detener grabación
                  </button>
                </>
              )}
              {recorder.draft && (
                <>
                  <button
                    className="secondary"
                    disabled={!voiceReady || !!busy}
                    onClick={transcribe}
                  >
                    Transcribir grabación
                  </button>
                  <button className="text-button" disabled={!!busy} onClick={recorder.discard}>
                    Descartar grabación
                  </button>
                </>
              )}
            </div>
            <p className="dialogue-muted">
              El audio no se guarda. El dictado puede confundir palabras y no evalúa tu
              pronunciación.
            </p>
          </div>
        )}
        {messages.length > 0 && (
          <div className="tutor-controls">
            {!review && (
              <button
                className="secondary"
                disabled={
                  !ready ||
                  !!busy ||
                  recording ||
                  !!recorder.draft ||
                  !messages.some((item) => item.role === 'user')
                }
                onClick={() => reply(undefined, true)}
              >
                Revisar últimos turnos
              </button>
            )}
            <button className="secondary" onClick={download}>
              Descargar conversación
            </button>
            <button
              className="text-button"
              disabled={!!busy || recording}
              onClick={() => {
                if (
                  !window.confirm(
                    '¿Comenzar otra conversación? Descarga la actual antes si quieres conservarla.',
                  )
                )
                  return
                speech.stop()
                recorder.discard()
                setMessages([])
                setReview('')
                setDraft('')
                setError('')
              }}
            >
              Nueva conversación
            </button>
          </div>
        )}
        <p className="dialogue-muted">
          Para cuidar la memoria, el tutor recuerda los últimos turnos; el texto anterior sigue
          visible.
        </p>
      </div>
      {review && (
        <div className="dialogue-panel tutor-review">
          <h3>Tu revisión</h3>
          <p>{review}</p>
          <small>
            Sugerencia de un modelo pequeño sobre los turnos recientes; compruébala antes de tomarla
            como correcta.
          </small>
        </div>
      )}
    </section>
  )
}
