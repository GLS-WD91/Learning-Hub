import type { AppData } from '../types'

const DB_NAME = 'learning-hub'
const STORE = 'kv'
const KEY = 'app'
const FALLBACK = 'lh-data'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function idbGet(): Promise<AppData | null> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(KEY)
    request.onsuccess = () => resolve((request.result as AppData | undefined) ?? null)
    request.onerror = () => reject(request.error)
  })
}

async function idbSet(data: AppData): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(data, KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadState(): Promise<AppData | null> {
  try {
    const stored = await idbGet()
    if (stored) return stored
  } catch {
    /* fall through */
  }
  try {
    const raw = localStorage.getItem(FALLBACK)
    return raw ? (JSON.parse(raw) as AppData) : null
  } catch {
    return null
  }
}

export async function saveState(data: AppData): Promise<void> {
  try {
    localStorage.setItem('lh-theme', data.settings.theme)
  } catch {
    /* ignore quota / private mode */
  }
  try {
    await idbSet(data)
    return
  } catch {
    localStorage.setItem(FALLBACK, JSON.stringify(data))
  }
}
