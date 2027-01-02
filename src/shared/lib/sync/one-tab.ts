const LOCK = 'pt-sync'
const LONGEST_WAIT_MS = 30_000

export async function inOneTab<T>(work: () => Promise<T>, wait = LONGEST_WAIT_MS): Promise<T> {
  let started = false
  const start = () => {
    started = true
    return work()
  }
  try {
    return await navigator.locks.request(LOCK, { signal: AbortSignal.timeout(wait) }, start)
  } catch (error) {
    if (started) throw error
    return start()
  }
}
