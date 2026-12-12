import {
  clefsInForce,
  HOME_CLEF,
  type Clef,
  type ClefsInForce,
  type Hand,
} from '@/shared/lib/music'
import { staffPlace } from '@/shared/lib/notation'
import { isHandLayer, type Draft, type NoteLayer } from './draft'
import { withBar } from './notes'
import { barsOf } from './timeline'

export function clefAt(draft: Draft, index: number, layer: NoteLayer): Clef {
  const bars = barsOf(draft).map(({ bar }) => bar)
  const now: ClefsInForce = clefsInForce(bars)[index] ?? HOME_CLEF
  if (isHandLayer(layer)) return now[layer]
  const place = staffPlace(layer)
  return now[place] ?? draft.staves[place]?.clef ?? 'treble'
}

function setClef(draft: Draft, index: number, hand: Hand, clef: Clef): Draft {
  const bars = barsOf(draft).map(({ bar }) => bar)
  const before = index > 0 ? (clefsInForce(bars)[index - 1] ?? HOME_CLEF) : HOME_CLEF
  return withBar(draft, index, ({ clefs, ...bar }) => {
    const { [hand]: _was, ...others } = clefs ?? {}
    const next = before[hand] === clef ? others : { ...others, [hand]: clef }
    return Object.keys(next).length > 0 ? { ...bar, clefs: next } : bar
  })
}

export function setClefIn(draft: Draft, index: number, hand: Hand, clef: Clef, to?: number): Draft {
  if (to === undefined) return setClef(draft, index, hand, clef)
  const last = barsOf(draft).length - 1
  const after = to < last ? clefAt(draft, to + 1, hand) : null
  const changed = setClef(draft, index, hand, clef)
  return after === null ? changed : setClef(changed, to + 1, hand, after)
}

export function movedClef(draft: Draft, hand: Hand, from: number, to: number): Draft | null {
  const bars = barsOf(draft)
  const clef = bars[from]?.bar.clefs?.[hand]
  if (from === 0 || to <= 0 || from === to || !clef || !bars[to]) return null
  const lifted = withBar(draft, from, ({ clefs, ...bar }) => {
    const { [hand]: _was, ...others } = clefs ?? {}
    return Object.keys(others).length > 0 ? { ...bar, clefs: others } : bar
  })
  return setClef(lifted, to, hand, clef)
}
