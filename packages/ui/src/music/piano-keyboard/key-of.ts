import { midi, type Midi } from '@piano/music'
import { MIDI_HOOK } from '../../lib/dom-hooks'
import { closestOf } from '../../lib/elements'

export function keyOf(target: EventTarget | null): Midi | null {
  const key = target instanceof Element ? closestOf(target, MIDI_HOOK.any, HTMLElement) : null
  return key ? midi(Number(MIDI_HOOK.read(key))) : null
}
