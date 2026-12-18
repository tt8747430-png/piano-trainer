import { sheetSets } from '@/entities/book'
import type { ChordSheetSong } from '@/entities/chord-sheet'
import {
  chartOf,
  harmoniesOf,
  harmonyChart,
  isDegreePiece,
  isPiece,
  type Piece,
  plannedSongCollections,
  sectionMarks,
} from '@/entities/piece'
import type { LocalText } from '@/shared/i18n'
import { chartToSheet, isSheetSectionKind, sheetToText } from '@/shared/lib/arrangement'

interface SongShelf {
  readonly id: string
  readonly name: LocalText
  readonly songs: readonly ChordSheetSong[]
}

function songsOf(piece: Piece): ChordSheetSong[] {
  if (piece.kind !== 'song' || isDegreePiece(piece)) return []
  const written = chartOf(piece)
  const kinds = sectionMarks(piece.lines).map((section) =>
    section.kind === 'part' && section.label === 'B'
      ? 'bridge'
      : isSheetSectionKind(section.kind)
        ? section.kind
        : 'verse',
  )
  const by = (piece.credits ?? []).flatMap((credit) => ('names' in credit ? [credit.names] : []))
  const song = { name: piece.title, by: by.join(', '), tempo: piece.tempo }
  const sheet = chartToSheet(written, kinds)
  if (!sheet) return []
  return [
    { id: piece.id, ...song, text: sheetToText(sheet) },
    ...harmoniesOf(piece).flatMap((harmony) => {
      const changed = chartToSheet(harmonyChart(piece, written, harmony.id), kinds)
      return changed
        ? [
            {
              id: `${piece.id}:${harmony.id}`,
              ...song,
              text: sheetToText(changed),
              version: harmony.name,
            },
          ]
        : []
    }),
  ]
}

export function songShelves(): SongShelf[] {
  const sets = sheetSets()
  return plannedSongCollections()
    .map((collection) => ({
      id: collection.id,
      name: collection.name,
      songs: [
        ...collection.entries.flatMap((entry) => (isPiece(entry) ? songsOf(entry) : [])),
        ...sets.flatMap((set) => (set.shelf === collection.id ? set.songs : [])),
      ],
    }))
    .filter((shelf) => shelf.songs.length > 0)
}
