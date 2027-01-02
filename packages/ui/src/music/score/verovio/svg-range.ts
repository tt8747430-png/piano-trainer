import { reachOf, type NoteRanges, type Score } from '@piano/music/notation'
import { writtenNotes } from './written-notes'

const REACH_CLASS = { professional: 'past-comfortable', beyond: 'past-professional' } as const

export function markRanges(svg: Element, score: Score, ranges: NoteRanges): () => void {
  const keys = new Map(
    writtenNotes(score).flatMap(({ id, written, staff }) => {
      const range = ranges[staff]
      return range ? [[id, { key: written.midi, range }] as const] : []
    }),
  )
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
