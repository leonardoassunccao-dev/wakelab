const DB_NAME = 'wakelab-audio'
const STORE = 'sounds'

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function transact(mode, operation) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const request = operation(tx.objectStore(STORE))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    tx.oncomplete = () => db.close()
  })
}

export const audioDb = {
  list: () => transact('readonly', (store) => store.getAll()),
  get: (id) => transact('readonly', (store) => store.get(id)),
  put: (sound) => transact('readwrite', (store) => store.put(sound)),
  remove: (id) => transact('readwrite', (store) => store.delete(id)),
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export function dataUrlToBlob(dataUrl) {
  const [meta, data] = dataUrl.split(',')
  const type = meta.match(/:(.*?);/)?.[1] || 'audio/mpeg'
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  return new Blob([bytes], { type })
}
