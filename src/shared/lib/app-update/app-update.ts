export type UpdateStatus =
  'current' | 'checking' | 'downloading' | 'ready' | 'installing' | 'offline' | 'failed'

export type UpdateFound = 'ready' | 'downloading' | 'none' | 'timedOut'

interface UpdateWorker {
  look(): Promise<UpdateFound>
  install(): void
}

export interface AppUpdate {
  status(): UpdateStatus
  subscribe(onChange: () => void): () => void
  connect(worker: UpdateWorker): void
  found(): void
  lost(): void
  check(): Promise<void>
  install(): void
}

const BUSY: ReadonlySet<UpdateStatus> = new Set(['checking', 'downloading', 'ready', 'installing'])

const CHECK_SHOWN = 900

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export function createAppUpdate({
  online = () => navigator.onLine,
  least = CHECK_SHOWN,
  reload = () => window.location.reload(),
}: { online?: () => boolean; least?: number; reload?: () => void } = {}): AppUpdate {
  let status: UpdateStatus = 'current'
  let worker: UpdateWorker = { look: () => Promise.resolve('none'), install: reload }
  const listeners = new Set<() => void>()
  const set = (next: UpdateStatus) => {
    if (next === status) return
    status = next
    for (const listener of listeners) listener()
  }
  return {
    status: () => status,
    subscribe(onChange) {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    connect(registered) {
      worker = registered
    },
    found: () => {
      if (status !== 'installing') set('ready')
    },
    lost: () => {
      if (status === 'downloading' || status === 'checking') set('failed')
    },
    async check() {
      if (BUSY.has(status)) return
      if (!online()) return set('offline')
      set('checking')
      const shown = pause(least)
      const found = await worker.look().catch(() => null)
      await shown
      if (status !== 'checking') return
      if (found === null || found === 'timedOut') set(online() ? 'failed' : 'offline')
      else set(found === 'none' ? 'current' : found)
    },
    install() {
      if (status !== 'ready') return
      set('installing')
      worker.install()
    },
  }
}
