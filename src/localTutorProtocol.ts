import type { TutorScenario, TutorLanguageId, SpeechLanguage } from '../shared/tutor'

export const MODEL_CACHE = 'polyglot-local-models-v1'
export const CHAT_MODEL = 'onnx-community/Qwen2.5-0.5B-Instruct'
export const CHAT_REVISION = 'cc5cc01a65cc3ff17bdb73a7de33d879f62599b0'
export const VOICE_MODEL = 'onnx-community/whisper-tiny'
export const VOICE_REVISION = 'ff4177021cc41f7db950912b73ea4fdf7d01d8e7'
export type LocalMessage = { role: 'user' | 'assistant'; content: string }
export type LocalRequest =
  | { action: 'load'; kind: 'chat' | 'voice' }
  | {
      action: 'reply'
      messages: LocalMessage[]
      scenario: TutorScenario
      languageId: TutorLanguageId
      review?: boolean
    }
  | { action: 'transcribe'; samples: Float32Array; language: SpeechLanguage }
export type WorkerRequest = LocalRequest & { id: number }
export type WorkerReply =
  | { id: number; type: 'progress'; text: string }
  | { id: number; type: 'result'; text: string }
  | { id: number; type: 'error'; text: string }

// Bound context size for phones. Only successful turns enter this history.
export function recentMessages(messages: LocalMessage[]) {
  const result = messages.slice(-6).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 600),
  }))
  return result
}
