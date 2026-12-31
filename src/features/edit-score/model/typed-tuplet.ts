import { NOTE_VALUES, needsRatio, ticksOf, type NoteValue } from '@piano/music/notation'
import { barAt } from '@/entities/piece'
import { chosenTick } from './chosen'
import type { EditorState } from './state'
import { takesTuplet, tupletChosen } from './values'

interface TypedTuplet {
  readonly num: number
  readonly numbase: number | undefined
  readonly value: NoteValue
}

export function tupletRefusal(state: EditorState, { num, numbase, value }: TypedTuplet) {
  const { draft } = state
  const { meter } = draft
  const tuplet = tupletChosen(num, meter, numbase)
  if (!tuplet) return 'notKnown'
  if (!NOTE_VALUES.some((each) => takesTuplet(each, num, meter, numbase))) return 'tupletUneven'
  if (!takesTuplet(value, num, meter, numbase)) return 'tupletTooShort'
  const at = chosenTick(state)
  const { start, bar } = barAt(draft, at)
  const length = tuplet.numbase * ticksOf({ value, dots: 0 }, meter)
  return needsRatio(tuplet, meter) && at + length > start + bar.ticks ? 'tupletPastBar' : null
}
