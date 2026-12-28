export function followPointer(
  { pointerId }: { readonly pointerId: number },
  onMove: (event: PointerEvent) => void,
  onEnd: (event: PointerEvent) => void,
): () => void {
  const following = new AbortController()
  const { signal } = following
  const letGo = () => following.abort()
  const move = (event: PointerEvent) => {
    if (event.pointerId === pointerId) onMove(event)
  }
  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return
    letGo()
    onEnd(event)
  }
  window.addEventListener('pointermove', move, { signal })
  window.addEventListener('pointerup', end, { signal })
  window.addEventListener('pointercancel', end, { signal })
  return letGo
}
