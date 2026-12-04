import { accompanimentOptions, type BookPattern, type PatternBook } from '@/entities/pattern'
import { pieceById, wholeBar, type Piece } from '@/entities/piece'
import { voicedShown } from '@/features/play-example'
import { arrangePiece, ownChoice } from '@/features/practice'
import { arrange, type Chart, type Performance } from '@/shared/lib/arrangement'
import { C_MAJOR, note } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { audibleHands, isAudible, schedule, type Sound } from '@/shared/lib/schedule'
import { unmarked, type ShownKeys } from '@/shared/ui'

const TUNE_PIECE = 'otche'
const SAMPLE_TEMPO = 80
const C_CHORD = { root: note('C'), quality: 'maj' } as const
const C_BAR: Chart = {
  key: C_MAJOR,
  meter: '4/4',
  sections: [{ lines: [[wholeBar(C_CHORD)]] }],
}

export interface PatternSample {
  readonly music: TimedMusic
  readonly sounds: readonly Sound[]
  readonly shown: ShownKeys
  readonly piece: Piece | null
}

const BOTH = audibleHands('both')

function firstLine(performance: Performance): { music: TimedMusic; from: number; to: number } {
  const to =
    performance.bars.find((bar) => bar.section > 0 || bar.line > 0)?.startTick ??
    performance.totalTicks
  const before = (tick: number) => tick < to
  const { staves: _staves, ...piano } = performance
  return {
    music: {
      ...piano,
      bars: performance.bars.filter((bar) => before(bar.startTick)),
      notes: performance.notes.filter((n) => n.hand !== 'staff' && before(n.startTick)),
      chords: performance.chords.filter((chord) => before(chord.startTick)),
    },
    from: performance.notes.find((n) => isAudible(n, BOTH))?.startTick ?? 0,
    to,
  }
}

export function patternSample(
  pattern: BookPattern,
  book: PatternBook,
  over?: Piece,
): PatternSample {
  const tunePiece = over ?? (pattern.pattern.rh.kind === 'tune' ? pieceById(TUNE_PIECE) : undefined)
  const performance = tunePiece
    ? arrangePiece(tunePiece, { ...ownChoice(tunePiece), pattern: pattern.ref }, book)
    : arrange(C_BAR, {
        tonic: C_MAJOR.tonic,
        ...accompanimentOptions(book, {
          pattern: pattern.ref,
          rh: null,
          lh: null,
          inversion: null,
          nearest: true,
        }),
      })
  const { music, from, to } = firstLine(performance)
  const { sounds } = schedule(performance, {
    tempo: tunePiece?.tempo ?? SAMPLE_TEMPO,
    hands: BOTH,
    fromTick: from,
    toTick: to,
  })
  const keys = [...new Set(music.notes.map((n) => n.midi))].sort((a, b) => a - b)
  const shown = tunePiece ? unmarked(keys) : voicedShown(C_CHORD, keys)
  return { music, sounds, shown, piece: tunePiece ?? null }
}
