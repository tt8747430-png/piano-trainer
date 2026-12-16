import type { UpdateFound } from '@/shared/lib/app-update'

const LOOK_WAIT = 15_000

interface Watched {
  readonly state: ServiceWorkerState
  addEventListener(type: 'statechange', listener: () => void): void
  removeEventListener(type: 'statechange', listener: () => void): void
}

export interface Registration {
  readonly waiting: Watched | null
  readonly installing: Watched | null
  update(): Promise<unknown>
}

export async function lookFor(
  registration: Registration,
  { onInstalled, onLost }: { onInstalled: () => void; onLost: () => void },
  wait = LOOK_WAIT,
): Promise<UpdateFound> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<'timedOut'>((done) => {
    timer = setTimeout(() => done('timedOut'), wait)
  })
  const looked = await Promise.race([registration.update(), timeout]).finally(() =>
    clearTimeout(timer),
  )
  if (looked === 'timedOut') return 'timedOut'
  if (registration.waiting) return 'ready'
  const installing = registration.installing
  if (!installing) return 'none'
  const settle = () => {
    if (installing.state === 'installing') return
    installing.removeEventListener('statechange', settle)
    if (installing.state === 'redundant') onLost()
    else onInstalled()
  }
  installing.addEventListener('statechange', settle)
  return 'downloading'
}
