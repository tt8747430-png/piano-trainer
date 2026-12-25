export interface StaleCodePage {
  addEventListener(type: string, listener: (event: Event) => void, capture?: boolean): void
  readonly sessionStorage: Pick<Storage, 'getItem' | 'setItem'>
  readonly location: Pick<Location, 'reload'>
}

export function reloadOnStaleCode(page: StaleCodePage, now: () => number = Date.now): void {
  const key = 'pt-reloaded-for-stale-code'
  const onceWithinMs = 60_000
  const reloadOnce = (event: Event) => {
    try {
      const last = Number(page.sessionStorage.getItem(key))
      if (now() - last < onceWithinMs) return
      page.sessionStorage.setItem(key, String(now()))
    } catch {
      return
    }
    event.preventDefault()
    page.location.reload()
  }
  page.addEventListener('vite:preloadError', reloadOnce)
  page.addEventListener(
    'error',
    (event) => {
      if (event.target instanceof HTMLScriptElement && event.target.type === 'module')
        reloadOnce(event)
    },
    true,
  )
}
