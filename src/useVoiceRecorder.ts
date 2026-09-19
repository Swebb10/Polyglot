import { useEffect, useRef, useState } from 'react'

export function useVoiceRecorder(maxSeconds = 60) {
  const [status, setStatus] = useState<'idle' | 'requesting' | 'recording' | 'stopping'>('idle')
  const [draft, setDraft] = useState<{ audio: Blob; duration: number } | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const active = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const generation = useRef(0)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  function release() {
    clearInterval(timer.current)
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null
  }
  function cancel() {
    generation.current++
    if (active.current && active.current.state !== 'inactive') active.current.stop()
    active.current = null
    release()
    setStatus('idle')
  }
  useEffect(
    () => () => {
      generation.current++
      if (active.current && active.current.state !== 'inactive') active.current.stop()
      active.current = null
      release()
    },
    [],
  )
  function stop() {
    if (active.current?.state === 'recording') {
      setStatus('stopping')
      active.current.stop()
      release()
    }
  }
  async function start() {
    if (status !== 'idle' || draft) return
    setError('')
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError(
        'Este navegador no permite grabar aquí. Abre la aplicación mediante HTTPS (o localhost) en un navegador con acceso al micrófono.',
      )
      return
    }
    const token = ++generation.current
    setStatus('requesting')
    try {
      const acquired = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (token !== generation.current) {
        acquired.getTracks().forEach((track) => track.stop())
        return
      }
      stream.current = acquired
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((mime) =>
        MediaRecorder.isTypeSupported(mime),
      )
      const recorder = new MediaRecorder(acquired, type ? { mimeType: type } : undefined)
      active.current = recorder
      const chunks: Blob[] = []
      let failed = false
      const started = Date.now()
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data)
      }
      recorder.onerror = () => {
        failed = true
        if (token !== generation.current) return
        release()
        setError('La grabación se interrumpió. Revisa el micrófono y vuelve a intentarlo.')
        setStatus('idle')
      }
      recorder.onstop = () => {
        if (token !== generation.current) return
        release()
        active.current = null
        setStatus('idle')
        if (failed) return
        const audio = new Blob(chunks, {
          type: recorder.mimeType || chunks[0]?.type || 'audio/webm',
        })
        if (!audio.size) {
          setError('No se capturó audio. Inténtalo de nuevo.')
          return
        }
        setDraft({ audio, duration: Math.min(maxSeconds, (Date.now() - started) / 1000) })
      }
      recorder.start(250)
      setSeconds(0)
      setStatus('recording')
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - started) / 1000)
        setSeconds(Math.min(maxSeconds, elapsed))
        if (elapsed >= maxSeconds) stop()
      }, 250)
    } catch (cause) {
      if (token !== generation.current) return
      release()
      setStatus('idle')
      const name = cause instanceof DOMException ? cause.name : ''
      setError(
        name === 'NotAllowedError'
          ? 'No se permitió usar el micrófono. Actívalo en los permisos de este sitio y vuelve a intentarlo.'
          : name === 'NotFoundError'
            ? 'No se encontró un micrófono. Conecta uno y vuelve a intentarlo.'
            : 'No se pudo abrir el micrófono. Comprueba que esté disponible e inténtalo de nuevo.',
      )
    }
  }
  return { status, draft, seconds, error, start, stop, cancel, discard: () => setDraft(null) }
}
