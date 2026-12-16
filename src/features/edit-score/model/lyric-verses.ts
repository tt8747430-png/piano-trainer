import type { NoteLyrics } from '@/shared/lib/music'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { isAt, notesOf, withNotes, type Where } from './notes'

function shifted(lyrics: NoteLyrics, by: -1 | 1): NoteLyrics | null {
  const moved: (NoteLyrics[number] | null)[] = []
  for (const [verse, syllable] of lyrics.entries()) {
    if (syllable === null) continue
    const to = verse + by
    if (to < 0) return null
    moved[to] = syllable
  }
  return Array.from({ length: moved.length }, (_, verse) => moved[verse] ?? null)
}

export function versesMoved(draft: Draft, layer: NoteLayer, where: Where, by: -1 | 1): Draft {
  const notes = notesOf(draft, layer)
  const chosen = notes.filter((n) => isAt(where)(n) && n.lyrics && n.lyrics.length > 0)
  const moves = chosen.map((n) => (n.lyrics ? shifted(n.lyrics, by) : null))
  if (chosen.length === 0 || moves.some((lyrics) => lyrics === null)) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) => {
      const at = chosen.indexOf(n)
      const lyrics = moves[at]
      return at < 0 || !lyrics ? n : { ...n, lyrics }
    }),
  )
}
