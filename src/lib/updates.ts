type Refresh = () => Promise<void>
type Listener = (refresh: Refresh | null) => void

let pending: Refresh | null = null
const listeners = new Set<Listener>()

export function setUpdateAvailable(refresh: Refresh | null): void {
  pending = refresh
  for (const listener of listeners) listener(refresh)
}

export function subscribeToUpdate(listener: Listener): () => void {
  listeners.add(listener)
  listener(pending)
  return () => listeners.delete(listener)
}
