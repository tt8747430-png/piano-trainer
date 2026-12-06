import { CHORD_SHEET_SONGS, type ChordSheetSong } from '@/entities/chord-sheet'
import {
  chartOf,
  harmoniesOf,
  harmonyChart,
  isDegreePiece,
  isPiece,
  SONG_COLLECTIONS,
  type Piece,
  type SectionKind as PieceSectionKind,
} from '@/entities/piece'
import type { LocalText } from '@/shared/i18n'
import { chartToSheet, sheetToText, type SectionKind } from '@/shared/lib/arrangement'

export interface SongShelf {
  readonly id: string
  readonly name: LocalText
  readonly songs: readonly ChordSheetSong[]
}

const SHEET_KIND: Partial<Record<PieceSectionKind, SectionKind>> = {
  intro: 'intro',
  verse: 'verse',
  chorus: 'chorus',
  bridge: 'bridge',
  interlude: 'solo',
  ending: 'outro',
}

function songsOf(piece: Piece): ChordSheetSong[] {
  if (piece.kind !== 'song' || isDegreePiece(piece)) return []
  const written = chartOf(piece)
  const kinds = piece.sections.map((section) =>
    section.kind === 'part' && section.label === 'B'
      ? 'bridge'
      : (SHEET_KIND[section.kind] ?? 'verse'),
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
  return SONG_COLLECTIONS.map((collection) => ({
    id: collection.id,
    name: collection.name,
    songs: [
      ...collection.entries.flatMap((entry) => (isPiece(entry) ? songsOf(entry) : [])),
      ...(collection.id === 'worship' ? CHORD_SHEET_SONGS : []),
    ],
  })).filter((shelf) => shelf.songs.length > 0)
}
