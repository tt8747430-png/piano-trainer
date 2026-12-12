import {
  layerNumber,
  noteId,
  reachOf,
  type NoteRange,
  type NoteRanges,
  type Score,
} from '@/shared/lib/notation'
import type { Midi } from '@/shared/lib/music'

const REACH_CLASS = { professional: 'past-comfortable', beyond: 'past-professional' } as const

export function markRanges(svg: Element, score: Score, ranges: NoteRanges): () => void {
  const keys = new Map<string, { readonly key: Midi; readonly range: NoteRange }>()
  for (const measure of score.measures)
    for (const staff of score.staves) {
      const range = ranges[staff]
      if (!range) continue
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events)
          if (event.kind === 'notes')
            event.notes.forEach((written, i) =>
              keys.set(noteId(staff, event.tick, layerNumber(voice, v), i), {
                key: written.midi,
                range,
              }),
            )
    }
  const marked: Element[] = []
  for (const note of svg.querySelectorAll('g.note[id^="n-"]')) {
    const found = keys.get(note.id)
    if (!found) continue
    const reach = reachOf(found.key, found.range)
    if (reach === 'comfortable') continue
    note.classList.add(REACH_CLASS[reach])
    marked.push(note)
  }
  return () => {
    for (const note of marked) note.classList.remove(...Object.values(REACH_CLASS))
  }
}
