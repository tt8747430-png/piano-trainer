import { clefsInForce, HOME_CLEF, type BarClefs, type Clef, type ClefsInForce } from '@piano/music'
import { staffPlace } from '@piano/music/notation'
import { isHandLayer, type Draft, type NoteLayer, barsOf } from '@/entities/piece'
import { withBar } from './notes'
import { setStaffClef } from './staves'

export function clefAt(draft: Draft, index: number, layer: NoteLayer): Clef {
  const bars = barsOf(draft).map(({ bar }) => bar)
  const now: ClefsInForce = clefsInForce(bars)[index] ?? HOME_CLEF
  if (isHandLayer(layer)) return now[layer]
  const place = staffPlace(layer)
  return now[place] ?? draft.staves[place]?.clef ?? 'treble'
}

const withBarClef = (draft: Draft, index: number, layer: NoteLayer, clef: Clef | null): Draft =>
  withBar(draft, index, ({ clefs, ...bar }) => {
    const staff = isHandLayer(layer) ? layer : staffPlace(layer)
    const { [staff]: _was, ...others } = clefs ?? {}
    const next: BarClefs = clef === null ? others : { ...others, [staff]: clef }
    return Object.keys(next).length > 0 ? { ...bar, clefs: next } : bar
  })

function setClef(draft: Draft, index: number, layer: NoteLayer, clef: Clef): Draft {
  if (index === 0 && !isHandLayer(layer))
    return setStaffClef(withBarClef(draft, 0, layer, null), staffPlace(layer), clef)
  const before =
    index > 0 ? clefAt(draft, index - 1, layer) : isHandLayer(layer) ? HOME_CLEF[layer] : null
  return withBarClef(draft, index, layer, before === clef ? null : clef)
}

export function setClefIn(
  draft: Draft,
  index: number,
  layer: NoteLayer,
  clef: Clef,
  to?: number,
): Draft {
  if (to === undefined) return setClef(draft, index, layer, clef)
  const last = barsOf(draft).length - 1
  const after = to < last ? clefAt(draft, to + 1, layer) : null
  const changed = setClef(draft, index, layer, clef)
  return after === null ? changed : setClef(changed, to + 1, layer, after)
}

export function movedClef(draft: Draft, layer: NoteLayer, from: number, to: number): Draft | null {
  const bars = barsOf(draft)
  const clef = bars[from]?.bar.clefs?.[isHandLayer(layer) ? layer : staffPlace(layer)]
  if (from === 0 || to <= 0 || from === to || !clef || !bars[to]) return null
  return setClef(withBarClef(draft, from, layer, null), to, layer, clef)
}
