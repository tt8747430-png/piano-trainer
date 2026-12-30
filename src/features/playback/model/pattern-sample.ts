import { unmarked, type ShownKeys } from '@piano/ui/music'
import { accompanimentOptions, type BookPattern, type Patterns } from '@/entities/pattern'
import { pieceById, wholeBar, type Piece, arrangePiece, ownChoice } from '@/entities/piece'
import { arrange, type Chart, type Performance } from '@piano/music/arrangement'
import { C_MAJOR, note, splitHands, type Tick } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { audibleHands, isAudible, schedule, type Sound } from '@/shared/lib/schedule'
import { voicedShown } from './marks'

const TUNE_PIECE = 'otche'
const SAMPLE_TEMPO = 80
const C_CHORD = { root: note('C'), quality: 'maj' } as const
const C_BAR: Chart = {
  key: C_MAJOR,
  meter: '4/4',
  sections: [{ systems: [[wholeBar(C_CHORD)]] }],
}

export interface PatternSample {
  readonly music: TimedMusic
  readonly sounds: readonly Sound[]
  readonly tempo: number
  readonly from: Tick
  readonly shown: ShownKeys
  readonly piece: Piece | null
}

const BOTH = audibleHands('both')

function firstSystem(performance: Performance): { music: TimedMusic; from: Tick; to: Tick } {
  const to =
    performance.bars.find((bar) => bar.section > 0 || bar.system > 0)?.startTick ??
    performance.totalTicks
  const before = (tick: number) => tick < to
  const { staves: _staves, ...piano } = performance
  return {
    music: {
      ...piano,
      bars: performance.bars
        .filter((bar) => before(bar.startTick))
        .map(({ tempo: _tempo, ...bar }) => bar),
      notes: performance.notes.filter((n) => n.hand !== 'staff' && before(n.startTick)),
      chords: performance.chords.filter((chord) => before(chord.startTick)),
    },
    from: performance.notes.find((n) => isAudible(n, BOTH))?.startTick ?? 0,
    to,
  }
}

export function patternSample(
  pattern: BookPattern,
  patterns: Patterns,
  over?: Piece,
): PatternSample {
  const tunePiece = over ?? (pattern.pattern.rh.kind === 'tune' ? pieceById(TUNE_PIECE) : undefined)
  const performance = tunePiece
    ? arrangePiece(tunePiece, { ...ownChoice(tunePiece), pattern: pattern.id }, patterns)
    : arrange(C_BAR, {
        tonic: C_MAJOR.tonic,
        ...accompanimentOptions(patterns, {
          pattern: pattern.id,
          rh: null,
          lh: null,
          inversion: null,
          nearest: true,
        }),
      })
  const { music, from, to } = firstSystem(performance)
  const tempo = tunePiece?.tempo ?? SAMPLE_TEMPO
  const { sounds } = schedule(performance, {
    tempo,
    hands: BOTH,
    fromTick: from,
    toTick: to,
  })
  const keys = [...new Set(music.notes.map((n) => n.midi))].sort((a, b) => a - b)
  const shown = tunePiece ? unmarked(keys) : voicedShown(C_CHORD, splitHands(keys))
  return { music, sounds, tempo, from, shown, piece: tunePiece ?? null }
}
