const CHANNEL = 'piano-trainer-restore'
const RESTORED = 'restored'

export function announceRestore(): void {
  const channel = new BroadcastChannel(CHANNEL)
  channel.postMessage(RESTORED)
  channel.close()
}

export function onRestoreElsewhere(listener: () => void): () => void {
  const channel = new BroadcastChannel(CHANNEL)
  channel.onmessage = (event) => {
    if (event.data === RESTORED) listener()
  }
  return () => channel.close()
}
