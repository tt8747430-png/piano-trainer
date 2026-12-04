export type UpdateStatus =
  'current' | 'checking' | 'downloading' | 'ready' | 'installing' | 'offline' | 'failed'

export type UpdateFound = 'ready' | 'downloading' | 'none'

export interface UpdateWorker {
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

export function createAppUpdate({
  online = () => navigator.onLine,
}: { online?: () => boolean } = {}): AppUpdate {
  let status: UpdateStatus = 'current'
  let worker: UpdateWorker | null = null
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
      if (status === 'downloading') set('failed')
    },
    async check() {
      if (BUSY.has(status)) return
      if (!online()) return set('offline')
      if (!worker) return set('current')
      set('checking')
      try {
        const found = await worker.look()
        if (status === 'checking') set(found === 'none' ? 'current' : found)
      } catch {
        set(online() ? 'failed' : 'offline')
      }
    },
    install() {
      if (status !== 'ready' || !worker) return
      set('installing')
      worker.install()
    },
  }
}
