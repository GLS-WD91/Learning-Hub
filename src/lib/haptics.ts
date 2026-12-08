export function tap(kind: 'light' | 'medium' | 'success' = 'light'): void {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (kind === 'success') navigator.vibrate([8, 28, 12])
  else navigator.vibrate(kind === 'medium' ? 14 : 8)
}
