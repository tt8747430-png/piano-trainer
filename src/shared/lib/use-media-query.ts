import { useCallback, useSyncExternalStore } from 'react'

/** A phone on its side, as `theme.css`'s `landscape-phone` variant says it: short and wide. */
export const LANDSCAPE_PHONE =
  '(orientation: landscape) and (max-height: 520px) and (max-width: 1023px)'

/**
 * A phone held upright: narrower than the 48rem a palette's panel takes beside the sheet. Its score's
 * page is one page of its width on the desk, not an A4 page shrunk to it (the PlayerApp board).
 */
export const PHONE_UPRIGHT = '(max-width: 47.99rem)'

/** A laptop: the sidebar shows, Settings a place of its own. */
export const LAPTOP = '(min-width: 64rem)'

/**
 * Wide enough for a page in two panes beside the sidebar (Settings' list and page, Songs' pane and
 * table): under 80rem the second pane is left a column too narrow to read (1024 measured), so the page
 * keeps one column (craft-details, every width holds).
 */
export const WIDE = '(min-width: 80rem)'

/** The learner asks for less motion: what would move changes at once. */
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/** Whether less motion is asked for now, for a change made outside render (a scroll, a transition). */
export const motionReduced = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.(REDUCED_MOTION).matches === true

/** One MediaQueryList per query and `matchMedia`: a render asks it, it never builds one anew. */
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

/** Whether a CSS media query matches now; the component re-renders when that changes. */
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
