import {
  env,
  pipeline,
  type TextGenerationPipeline,
  type AutomaticSpeechRecognitionPipeline,
} from '@huggingface/transformers'
import { tutorScenarios, tutorLanguages } from '../shared/tutor'
import {
  CHAT_MODEL,
  CHAT_REVISION,
  VOICE_MODEL,
  VOICE_REVISION,
  MODEL_CACHE,
  recentMessages,
  type WorkerRequest,
  type WorkerReply,
} from './localTutorProtocol'

env.allowLocalModels = false
env.cacheKey = MODEL_CACHE
// WASM works without WebGPU and without cross-origin isolation, including on phones.
env.backends.onnx.wasm!.numThreads = 1
env.backends.onnx.wasm!.proxy = false
let chat: TextGenerationPipeline | undefined
let voice: AutomaticSpeechRecognitionPipeline | undefined
let busy = false
const send = (reply: WorkerReply) => self.postMessage(reply)

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  const { id } = data
  if (busy) {
    send({ id, type: 'error', text: 'Espera a que termine la operación anterior.' })
    return
  }
  busy = true
  const progress = (event: { status: string; progress?: number }) => {
    if (event.status === 'progress')
      send({
        id,
        type: 'progress',
        text: `Descargando archivo del modelo · ${Math.round(event.progress ?? 0)} %`,
      })
    else if (event.status === 'done')
      send({ id, type: 'progress', text: 'Preparando el modelo en este dispositivo…' })
  }
  try {
    let text = ''
    if (data.action === 'load') {
      if (data.kind === 'chat' && !chat)
        chat = await pipeline('text-generation', CHAT_MODEL, {
          dtype: 'q8',
          device: 'wasm',
          revision: CHAT_REVISION,
          progress_callback: progress,
        })
      if (data.kind === 'voice' && !voice)
        voice = await pipeline('automatic-speech-recognition', VOICE_MODEL, {
          dtype: 'q8',
          device: 'wasm',
          revision: VOICE_REVISION,
          progress_callback: progress,
        })
    } else if (data.action === 'reply') {
      if (!chat) throw new Error('model not loaded')
      const scenario = tutorScenarios.find((item) => item.id === data.scenario)!
      const language = tutorLanguages[data.languageId]
      const system = data.review
        ? `You are a ${language.target} tutor. In Spanish, give one useful correction based ONLY on the student messages below, with a ${language.target} example. Do not invent errors. If there is no error, say so. Maximum 70 words. Never evaluate pronunciation.`
        : `You are Polyglot, an AI ${language.target} tutor. Answer the learner's last message in simple ${language.target} (A1). Use at most two short sentences. ${scenario.role} Explain in Spanish when asked for Spanish help.`
      const history = recentMessages(data.messages)
      if (!history.length || history[0].role === 'assistant')
        history.unshift({
          role: 'user',
          content: `Begin the conversation with a short ${language.target} greeting and one question.`,
        })
      if (data.review)
        history.push({
          role: 'user',
          content: 'Now review only my actual practice messages above in Spanish.',
        })
      const result = await chat([{ role: 'system', content: system }, ...history], {
        max_new_tokens: data.review ? 160 : 90,
        do_sample: false,
        repetition_penalty: 1.12,
      })
      const first = Array.isArray(result[0]) ? result[0][0] : result[0]
      const generated = first.generated_text
      text = typeof generated === 'string' ? generated : (generated.at(-1)?.content ?? '')
    } else {
      if (!voice || !data.samples.length || data.samples.length > 16000 * 31)
        throw new Error('invalid audio')
      const result = await voice(data.samples, {
        language: data.language,
        task: 'transcribe',
        max_new_tokens: 128,
      })
      text = (Array.isArray(result) ? result[0].text : result.text).trim()
      if (!text) throw new Error('empty audio')
    }
    if (data.action !== 'load' && !text.trim()) throw new Error('empty reply')
    send({ id, type: 'result', text: text.trim().slice(0, 3000) })
  } catch {
    send({
      id,
      type: 'error',
      text:
        data.action === 'load'
          ? 'No se pudo cargar el modelo. Comprueba la conexión y el espacio libre; cierra otras pestañas y vuelve a intentarlo. Este dispositivo podría no tener memoria suficiente.'
          : data.action === 'transcribe'
            ? 'No se pudo transcribir el audio. Prueba una frase más corta o escribe tu mensaje.'
            : 'No se pudo generar una respuesta local. Prueba un mensaje más corto o vuelve a cargar el tutor.',
    })
  } finally {
    busy = false
  }
}
