import { keyParam } from '@/shared/lib/music'
import { CHORD_PANELS, type ChordPlayerView } from '@/widgets/chord-player'
import { readKey, readNumerals, routeSearch, type Raw } from './read-search'

const SHEET_ID = /^sheet-\d+$/
const LINK_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

function panelOf(raw: unknown) {
  for (const each of CHORD_PANELS) if (each !== 'chords' && each === raw) return each
  return undefined
}

const sheetOf = (raw: unknown) => (typeof raw === 'string' && SHEET_ID.test(raw) ? raw : undefined)

export function readChordPlayerSearch(raw: Raw): ChordPlayerView {
  const key = readKey(raw.key)
  const p = readNumerals(raw.p, '')
  return {
    sheet: sheetOf(raw.sheet),
    p: p === '' ? undefined : p,
    key: key ? keyParam(key) : undefined,
    link: typeof raw.link === 'string' && LINK_ID.test(raw.link) ? raw.link : undefined,
    panel: panelOf(raw.panel),
    keys: raw.keys === 'off' ? 'off' : undefined,
    show: raw.show === 'sheet' ? 'sheet' : undefined,
  }
}
export const chordPlayerSearch = routeSearch(readChordPlayerSearch, {})
