import { useCallback, useSyncExternalStore } from 'react'

export const LANDSCAPE_PHONE =
  '(orientation: landscape) and (max-height: 520px) and (max-width: 1023px)'
export const LOW_PHONE = '(orientation: landscape) and (max-height: 387px) and (max-width: 1023px)'

export const LARGE_TEXT = '(max-width: 18rem)'

export const PHONE_UPRIGHT = '(max-width: 47.99rem)'

export const TABLET = '(min-width: 40rem)'

export const PAST_PHONE = '(min-width: 48rem)'

export const LAPTOP = '(min-width: 64rem)'

export const WIDE = '(min-width: 80rem)'

export const TWO_PANELS = '(min-width: 90rem)'
export const ROOMY = '(min-width: 100rem)'

export const LOW_WINDOW = '(max-height: 32.5rem)'

export const SHORT_WINDOW = '(max-height: 49.99rem)'

export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export const DARK_SCHEME = '(prefers-color-scheme: dark)'

export const motionReduced = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches === true

const lists = new WeakMap<typeof window.matchMedia, Map<string, MediaQueryList>>()

function listOf(query: string): MediaQueryList {
  const own = lists.get(window.matchMedia) ?? new Map<string, MediaQueryList>()
  lists.set(window.matchMedia, own)
  const known = own.get(query)
  if (known) return known
  const list = window.matchMedia(query)
  own.set(query, list)
  return list
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = listOf(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => listOf(query).matches)
}
