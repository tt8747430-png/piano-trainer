const TAKE_OVER_WAIT = 8_000

interface Waiting {
  readonly state: ServiceWorkerState
  postMessage(message: { type: 'SKIP_WAITING' }): void
  addEventListener(type: 'statechange', listener: () => void): void
}

interface Container {
  addEventListener(type: 'controllerchange', listener: () => void): void
}

export function takeOver(
  { waiting }: { readonly waiting: Waiting | null },
  container: Container,
  reload: () => void,
  wait = TAKE_OVER_WAIT,
): void {
  if (!waiting) return reload()
  let done = false
  const once = () => {
    if (done) return
    done = true
    clearTimeout(timer)
    reload()
  }
  const timer = setTimeout(once, wait)
  container.addEventListener('controllerchange', once)
  waiting.addEventListener('statechange', () => {
    if (waiting.state === 'activated' || waiting.state === 'redundant') once()
  })
  waiting.postMessage({ type: 'SKIP_WAITING' })
}
