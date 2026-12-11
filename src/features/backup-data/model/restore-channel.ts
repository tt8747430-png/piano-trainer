const CHANNEL = 'piano-trainer-restore'
const RESTORED = 'restored'

export function announceRestore(): void {
  if (typeof BroadcastChannel === 'undefined') return
  const channel = new BroadcastChannel(CHANNEL)
  channel.postMessage(RESTORED)
  channel.close()
}

export function onRestoreElsewhere(listener: () => void): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => {}
  const channel = new BroadcastChannel(CHANNEL)
  channel.onmessage = (event) => {
    if (event.data === RESTORED) listener()
  }
  return () => channel.close()
}
