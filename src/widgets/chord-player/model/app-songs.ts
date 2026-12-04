import { CHORD_SHEET_SONGS, type ChordSheetSong } from '@/entities/chord-sheet'
import {
  chartOf,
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

function songOf(piece: Piece): ChordSheetSong | null {
  if (piece.kind !== 'song' || isDegreePiece(piece)) return null
  const sheet = chartToSheet(
    chartOf(piece),
    piece.sections.map((section) =>
      section.kind === 'part' && section.label === 'B'
        ? 'bridge'
        : (SHEET_KIND[section.kind] ?? 'verse'),
    ),
  )
  if (!sheet) return null
  const by = (piece.credits ?? []).flatMap((credit) => ('names' in credit ? [credit.names] : []))
  return {
    id: piece.id,
    name: piece.title,
    by: by.join(', '),
    text: sheetToText(sheet),
    tempo: piece.tempo,
  }
}

export function songShelves(): SongShelf[] {
  return SONG_COLLECTIONS.map((collection) => ({
    id: collection.id,
    name: collection.name,
    songs: [
      ...collection.entries.flatMap((entry) => {
        const song = isPiece(entry) ? songOf(entry) : null
        return song ? [song] : []
      }),
      ...(collection.id === 'worship' ? CHORD_SHEET_SONGS : []),
    ],
  })).filter((shelf) => shelf.songs.length > 0)
}
