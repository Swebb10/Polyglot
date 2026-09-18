const normalize = (locale: string) => locale.toLowerCase().replaceAll('_', '-')

export function selectVoice(voices: SpeechSynthesisVoice[], locale: string) {
  const wanted = normalize(locale)
  return (
    voices.find((voice) => normalize(voice.lang) === wanted) ??
    voices.find((voice) => normalize(voice.lang).split('-')[0] === wanted.split('-')[0]) ??
    null
  )
}

// Some browsers populate the list asynchronously, or publish it in several batches.
export function waitForVoice(
  synth: SpeechSynthesis,
  locale: string,
  signal: AbortSignal,
): Promise<SpeechSynthesisVoice | null> {
  if (signal.aborted) return Promise.resolve(null)
  const existing = selectVoice(synth.getVoices(), locale)
  if (existing) return Promise.resolve(existing)
  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout>
    const finish = (voice: SpeechSynthesisVoice | null) => {
      clearTimeout(timer)
      synth.removeEventListener('voiceschanged', changed)
      signal.removeEventListener('abort', aborted)
      resolve(voice)
    }
    const changed = () => {
      const voice = selectVoice(synth.getVoices(), locale)
      if (voice) finish(voice)
    }
    const aborted = () => finish(null)
    synth.addEventListener('voiceschanged', changed)
    signal.addEventListener('abort', aborted, { once: true })
    timer = setTimeout(() => finish(selectVoice(synth.getVoices(), locale)), 2000)
    changed()
  })
}
