export type VoiceRecording = {
  id: string
  languageId: string
  phraseId: string
  text: string
  translation: string
  createdAt: string
  duration: number
  notes: string
  audio: Blob
}

// Audio belongs in IndexedDB, not the small localStorage progress document.
async function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('polyglot.recordings', 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore('recordings', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Cierra otras pestañas e inténtalo de nuevo.'))
  })
}

async function transaction<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('recordings', mode)
    let request: IDBRequest<T>
    try {
      request = action(tx.objectStore('recordings'))
    } catch (error) {
      tx.abort()
      db.close()
      reject(error)
      return
    }
    tx.oncomplete = () => {
      db.close()
      resolve(request.result)
    }
    tx.onabort = () => {
      db.close()
      reject(tx.error ?? new Error('No se pudo guardar el audio.'))
    }
    tx.onerror = () => {
      /* onabort reports transaction failures, including quota errors. */
    }
  })
}
export const recordingStore = {
  async list(languageId: string) {
    const records = await transaction<VoiceRecording[]>('readonly', (store) => store.getAll())
    return records
      .filter((record) => record.languageId === languageId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async save(record: VoiceRecording) {
    if (!record.audio.size || record.audio.size > 15 * 1024 * 1024)
      throw new Error('Audio vacío o demasiado grande.')
    await transaction('readwrite', (store) => store.add(record))
  },
  async remove(id: string) {
    await transaction('readwrite', (store) => store.delete(id))
  },
}
export function audioExtension(type: string) {
  return type.includes('mp4')
    ? 'm4a'
    : type.includes('ogg')
      ? 'ogg'
      : type.includes('webm')
        ? 'webm'
        : 'audio'
}
