interface Worker {
  readonly state: ServiceWorkerState
  postMessage(message: { type: 'SKIP_WAITING' }): void
  addEventListener(type: 'statechange', listener: () => void): void
}

export interface Workers {
  addEventListener(type: 'controllerchange', listener: () => void): void
  getRegistration(): Promise<
    | {
        readonly waiting: Worker | null
        readonly installing: Worker | null
        update(): Promise<unknown>
      }
    | undefined
  >
}

export async function reloadNewest(
  workers: Workers | undefined,
  reload: () => void,
  { look = 4_000, install = 20_000 }: { look?: number; install?: number } = {},
): Promise<void> {
  let done = false
  const once = () => {
    if (!done) reload()
    done = true
  }
  const registration = await workers?.getRegistration().catch(() => undefined)
  if (!workers || !registration) return once()
  await Promise.race([
    registration.update().catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, look)),
  ])
  const next = registration.installing ?? registration.waiting
  if (!next) return once()
  setTimeout(once, install)
  workers.addEventListener('controllerchange', once)
  const follow = () => {
    if (next.state === 'installed') next.postMessage({ type: 'SKIP_WAITING' })
    if (next.state === 'activated' || next.state === 'redundant') once()
  }
  next.addEventListener('statechange', follow)
  follow()
}
