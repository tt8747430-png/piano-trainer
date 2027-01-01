import { layerNumber, noteId } from './ids'
import type { Score } from './types'

const notePlace = (tick: number, midi: number): string => `${tick}:${midi}`

export function noteIds(score: Score): ReadonlyMap<string, readonly string[]> {
  const ids = new Map<string, string[]>()
  for (const measure of score.measures) {
    for (const staff of score.staves) {
      for (const [v, voice] of (measure.staves[staff] ?? []).entries()) {
        for (const event of voice.events) {
          if (event.kind !== 'notes') continue
          event.notes.forEach((written, i) => {
            if (written.continues) return
            const place = notePlace(event.tick, written.midi)
            const known = ids.get(place) ?? []
            known.push(noteId(staff, event.tick, layerNumber(voice, v), i))
            ids.set(place, known)
          })
        }
      }
    }
  }
  return ids
}
