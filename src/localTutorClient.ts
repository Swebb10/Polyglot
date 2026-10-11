import type { LocalRequest, WorkerReply } from './localTutorProtocol'

export class LocalTutorClient {
  private worker: Worker
  private sequence = 0
  private disposed = false
  private pending?: {
    id: number
    resolve: (text: string) => void
    reject: (error: Error) => void
    progress: (text: string) => void
    timer: ReturnType<typeof setTimeout>
  }
  constructor() {
    this.worker = new Worker(new URL('./localTutor.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      const current = this.pending
      if (!current || data.id !== current.id) return
      if (data.type === 'progress') {
        current.progress(data.text)
        return
      }
      clearTimeout(current.timer)
      this.pending = undefined
      if (data.type === 'error') current.reject(new Error(data.text))
      else current.resolve(data.text)
    }
    this.worker.onerror = () =>
      this.dispose(
        'El navegador no pudo ejecutar la IA local. Prueba de nuevo en Chrome con otras pestañas cerradas.',
      )
  }
  request(request: LocalRequest, progress: (text: string) => void = () => {}) {
    if (this.disposed)
      return Promise.reject(new Error('El tutor se cerró. Vuelve a cargarlo para continuar.'))
    if (this.pending)
      return Promise.reject(new Error('Espera a que termine la operación anterior.'))
    return new Promise<string>((resolve, reject) => {
      const id = ++this.sequence
      const timer = setTimeout(
        () =>
          this.dispose(
            'La operación tardó demasiado y se detuvo. Puedes volver a cargar el modelo; los archivos completos se conservan en caché.',
          ),
        request.action === 'load' ? 15 * 60_000 : 3 * 60_000,
      )
      this.pending = { id, resolve, reject, progress, timer }
      this.worker.postMessage({ ...request, id })
    })
  }
  dispose(reason = 'Operación cancelada.') {
    if (this.disposed) return
    this.disposed = true
    this.worker.terminate()
    if (this.pending) {
      clearTimeout(this.pending.timer)
      this.pending.reject(new Error(reason))
      this.pending = undefined
    }
  }
}

export async function decodeRecording(blob: Blob) {
  const decoder = new AudioContext()
  try {
    const audio = await decoder.decodeAudioData(await blob.arrayBuffer())
    if (!audio.duration || audio.duration > 31)
      throw new Error('Graba una frase de hasta 30 segundos.')
    const context = new OfflineAudioContext(1, Math.ceil(audio.duration * 16000), 16000)
    const source = context.createBufferSource()
    source.buffer = audio
    source.connect(context.destination)
    source.start()
    const rendered = await context.startRendering()
    return rendered.getChannelData(0)
  } finally {
    await decoder.close()
  }
}
