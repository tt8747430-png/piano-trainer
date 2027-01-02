import type { NoteLyrics } from '@piano/music'
import { layerNumber } from './ids'
import type { Measure, ScoreEvent, StaffId } from './types'

export interface HeldWord {
  readonly staff: StaffId
  readonly layer: number
  readonly verse: number
  readonly notes: number
}

interface SungNote {
  readonly staff: StaffId
  readonly layer: number
  readonly lyrics?: NoteLyrics | undefined
}

export const isStruck = (event: ScoreEvent): boolean =>
  event.kind === 'notes' && !event.notes.every(({ continues }) => continues)

export function heldWords(sung: Iterable<SungNote>): HeldWord[] {
  const held = new Map<string, HeldWord>()
  for (const { staff, layer, lyrics } of sung) {
    for (const [place, word] of held) {
      if (word.staff !== staff || word.layer !== layer) continue
      if (word.notes > 1) held.set(place, { ...word, notes: word.notes - 1 })
      else held.delete(place)
    }
    for (const [verse, syllable] of (lyrics ?? []).entries()) {
      if (!syllable) continue
      const place = `${staff} ${layer} ${verse}`
      if (syllable.held > 0 && !syllable.hyphen)
        held.set(place, { staff, layer, verse, notes: syllable.held })
      else held.delete(place)
    }
  }
  return [...held.values()]
}

export const heldWordsAt = (
  measures: readonly Pick<Measure, 'staves'>[],
  from: number,
  staves: readonly StaffId[],
): HeldWord[] =>
  heldWords(
    measures
      .slice(0, from)
      .flatMap((measure) =>
        staves.flatMap((staff) =>
          (measure.staves[staff] ?? []).flatMap((voice, v) =>
            voice.events.flatMap((event) =>
              event.kind === 'notes' && isStruck(event)
                ? [{ staff, layer: layerNumber(voice, v), lyrics: event.lyrics }]
                : [],
            ),
          ),
        ),
      ),
  )
