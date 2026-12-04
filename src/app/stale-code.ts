export const RELOADED_KEY = 'pt-reloaded-for-stale-code'
const ONCE_WITHIN_MS = 60_000

export interface StaleCodePage {
  addEventListener(type: 'vite:preloadError', listener: (event: Event) => void): void
  readonly sessionStorage: Pick<Storage, 'getItem' | 'setItem'>
  readonly location: Pick<Location, 'reload'>
}

export function reloadOnStaleCode(page: StaleCodePage, now: () => number = Date.now): void {
  page.addEventListener('vite:preloadError', (event) => {
    const last = Number(page.sessionStorage.getItem(RELOADED_KEY))
    if (Number.isFinite(last) && now() - last < ONCE_WITHIN_MS) return
    event.preventDefault()
    page.sessionStorage.setItem(RELOADED_KEY, String(now()))
    page.location.reload()
  })
}
