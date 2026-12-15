import { layerNumber, noteId } from './ids'
import type { Score } from './types'

export const notePlace = (tick: number, midi: number): string => `${tick}:${midi}`

export function noteIds(score: Score): ReadonlyMap<string, readonly string[]> {
  const ids = new Map<string, string[]>()
  const continued = new Set<string>()
  for (const measure of score.measures) {
    for (const staff of score.staves) {
      for (const [v, voice] of (measure.staves[staff] ?? []).entries()) {
        for (const event of voice.events) {
          if (event.kind !== 'notes') continue
          event.notes.forEach((written, i) => {
            const held = `${staff}:${written.midi}`
            const place = notePlace(event.tick, written.midi)
            if (!continued.has(held)) {
              const known = ids.get(place) ?? []
              known.push(noteId(staff, event.tick, layerNumber(voice, v), i))
              ids.set(place, known)
            }
            if (written.tie) continued.add(held)
            else continued.delete(held)
          })
        }
      }
    }
  }
  return ids
}
