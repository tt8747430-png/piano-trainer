import type { AccompanimentChoice } from '@/entities/pattern/@x/piece'
import type { ChordSize, SpelledNote } from '@/shared/lib/music'

export const SONG_VERSIONS = ['original', 'simple', 'easy'] as const
export type SongVersion = (typeof SONG_VERSIONS)[number]

export interface PracticeChoice extends AccompanimentChoice {
  readonly tonic: SpelledNote
  readonly chordSize: ChordSize | null
  readonly tune: boolean
  readonly version: SongVersion
  readonly harmony: string | null
  readonly signature: boolean
  readonly chordSymbols: boolean
  readonly clef: 'treble' | 'bass' | null
}
