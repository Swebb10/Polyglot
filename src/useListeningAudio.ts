import { useEffect, useRef, useState } from 'react'
import { languages } from './data'
import { waitForVoice } from './speech'

export function useListeningAudio(languageId: string, localOnly = false) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle')
  const [error, setError] = useState('')
  const [missingVoice, setMissingVoice] = useState(false)
  const request = useRef<AbortController | null>(null)
  const utterance = useRef<SpeechSynthesisUtterance | null>(null)
  useEffect(
    () => () => {
      request.current?.abort()
      if (utterance.current && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    },
    [],
  )
  function stop() {
    request.current?.abort()
    utterance.current = null
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setStatus('idle')
  }
  async function play(text: string, rate: number) {
    stop()
    setError('')
    if (!('speechSynthesis' in window)) {
      setError(
        'Este navegador no ofrece lectura en voz alta. Prueba con otro navegador compatible.',
      )
      return
    }
    const controller = new AbortController()
    request.current = controller
    setStatus('loading')
    try {
      const locale = languages.find((language) => language.id === languageId)?.locale ?? languageId
      const voice = await waitForVoice(window.speechSynthesis, locale, controller.signal, localOnly)
      if (controller.signal.aborted) return
      if (!voice) {
        setMissingVoice(true)
        setStatus('idle')
        return
      }
      setMissingVoice(false)
      const next = new SpeechSynthesisUtterance(text)
      next.lang = locale
      next.voice = voice
      next.rate = rate
      utterance.current = next
      next.onend = () => {
        if (controller.signal.aborted) return
        utterance.current = null
        setStatus('idle')
      }
      next.onerror = (event) => {
        if (controller.signal.aborted) return
        utterance.current = null
        setStatus('idle')
        if (event.error !== 'canceled' && event.error !== 'interrupted')
          setError('No se pudo reproducir el audio. Revisa el sonido y vuelve a intentarlo.')
      }
      setStatus('playing')
      window.speechSynthesis.resume()
      window.speechSynthesis.speak(next)
    } catch {
      if (!controller.signal.aborted) {
        setStatus('idle')
        setError('No se pudo iniciar el audio. Vuelve a intentarlo.')
      }
    }
  }
  return { status, error, missingVoice, closeHelp: () => setMissingVoice(false), play, stop }
}
