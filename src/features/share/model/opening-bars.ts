import { defaultPattern } from '@/entities/pattern'
import { chartOf, markedLine, readSharedSong } from '@/entities/piece'
import type { PublicEntry } from '@/shared/api/public-library'
import { chordSymbol } from '@piano/music'

const CARD_BARS = 4

export function openingBars(entry: Pick<PublicEntry, 'opening' | 'meta'>): string[][] | null {
  if (!entry.opening) return null
  const song = readSharedSong({
    title: 'Opening',
    key: entry.meta.key ?? 'C',
    meter: entry.meta.meter ?? '4/4',
    tempo: 90,
    pattern: defaultPattern('song'),
    lines: [markedLine({ kind: 'verse' }, entry.opening)],
  })
  if (!song) return null
  try {
    const [system] =
      chartOf({ id: 'opening', kind: 'song', ...song.music, title: song.title }).sections[0]
        ?.systems ?? []
    const bars = (system ?? []).slice(0, CARD_BARS).map((bar) => bar.chords.map(chordSymbol))
    return bars.some((bar) => bar.length > 0) ? bars : null
  } catch {
    return null
  }
}
