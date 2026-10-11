import { afterEach, expect, it, vi } from 'vitest'
import { recentMessages, type LocalMessage } from '../src/localTutorProtocol'
import { LocalTutorClient } from '../src/localTutorClient'
import { waitForVoice } from '../src/speech'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('limits context without changing the transcript or losing the preceding question', () => {
  const messages: LocalMessage[] = Array.from({ length: 9 }, (_, i) => ({
    role: i % 2 ? 'assistant' : 'user',
    content: `${i}`.repeat(900),
  }))
  const bounded = recentMessages(messages)
  expect(bounded).toHaveLength(6)
  expect(bounded[0].role).toBe('assistant')
  expect(bounded.every((item) => item.content.length === 600)).toBe(true)
  expect(messages[0].content.length).toBe(900)
})

function fakeWorker() {
  const state = {
    stopped: false,
    last: { id: 0 },
    listener: (event: unknown) => {
      void event
    },
  }
  class FakeWorker {
    set onmessage(value: (event: unknown) => void) {
      state.listener = value
    }
    onerror = null
    postMessage(value: { id: number }) {
      state.last = value
    }
    terminate() {
      state.stopped = true
    }
  }
  vi.stubGlobal('Worker', FakeWorker)
  return state
}
it('cancels in-flight computation and rejects instead of delivering a late result', async () => {
  const state = fakeWorker()
  const client = new LocalTutorClient()
  const request = client.request({ action: 'load', kind: 'chat' })
  const assertion = expect(request).rejects.toThrow('cancelada')
  client.dispose()
  state.listener({ data: { id: state.last.id, type: 'result', text: 'late' } })
  await assertion
  expect(state.stopped).toBe(true)
  await expect(client.request({ action: 'load', kind: 'chat' })).rejects.toThrow('se cerró')
})

it('local playback skips a remote exact match and uses an installed voice', async () => {
  const remote = { lang: 'de-DE', localService: false } as SpeechSynthesisVoice
  const local = { lang: 'de-AT', localService: true } as SpeechSynthesisVoice
  const synth = { getVoices: () => [remote, local] } as SpeechSynthesis
  expect(await waitForVoice(synth, 'de-DE', new AbortController().signal, true)).toBe(local)
  expect(await waitForVoice(synth, 'de-DE', new AbortController().signal)).toBe(remote)
})
it('allows progress but only accepts the matching result and prevents concurrent requests', async () => {
  const state = fakeWorker()
  const client = new LocalTutorClient()
  const progress = vi.fn()
  const request = client.request({ action: 'load', kind: 'chat' }, progress)
  await expect(client.request({ action: 'load', kind: 'voice' })).rejects.toThrow('Espera')
  state.listener({ data: { id: 999, type: 'result', text: 'wrong' } })
  state.listener({ data: { id: state.last.id, type: 'progress', text: '50 %' } })
  state.listener({ data: { id: state.last.id, type: 'result', text: 'ready' } })
  expect(await request).toBe('ready')
  expect(progress).toHaveBeenCalledWith('50 %')
  client.dispose()
})
it('stops a stalled model operation after the deadline', async () => {
  vi.useFakeTimers()
  const state = fakeWorker()
  const client = new LocalTutorClient()
  const request = client.request({
    action: 'transcribe',
    samples: new Float32Array(160),
    language: 'german',
  })
  const assertion = expect(request).rejects.toThrow('tardó demasiado')
  await vi.advanceTimersByTimeAsync(180000)
  await assertion
  expect(state.stopped).toBe(true)
})
