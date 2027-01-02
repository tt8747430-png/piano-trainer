import { readProgression, type LessonBlock } from '@/entities/lesson'
import {
  intervalHeard,
  lineSounds,
  progressionRow,
  rowSounds,
  scaleSounds,
  symbolsRow,
} from '@/features/playback'
import { C_MAJOR, noteParam } from '@piano/music'
import type { NoteSound } from '@/shared/lib/schedule'
import { placedChords, placedSounds, writtenAsRow } from './chord-example'

const HEARD_KINDS = ['chords', 'notes', 'interval', 'scale', 'progression'] as const
export type HeardBlock = Extract<LessonBlock, { readonly kind: (typeof HEARD_KINDS)[number] }>

export const canBeHeard = (block: LessonBlock): block is HeardBlock =>
  HEARD_KINDS.some((kind) => kind === block.kind)

export function heardSounds(block: HeardBlock): NoteSound[] {
  switch (block.kind) {
    case 'chords':
      return writtenAsRow(block)
        ? rowSounds(symbolsRow(block.symbols))
        : placedSounds(placedChords(block.symbols, block.melody))
    case 'notes':
      return lineSounds({
        notes: block.notes,
        bass: block.bass,
        clef: block.clef,
        meter: block.meter ?? '4/4',
        key: block.key ?? C_MAJOR,
      })
    case 'interval':
      return intervalHeard(noteParam(block.root), block.interval)
    case 'scale':
      return scaleSounds(noteParam(block.root), block.scale)
    case 'progression': {
      const { numerals, key, size } = readProgression(block)
      return rowSounds(progressionRow(numerals, key, size))
    }
  }
}

export const isHeardFirst = (block: LessonBlock): block is HeardBlock =>
  canBeHeard(block) && block.listen === true
