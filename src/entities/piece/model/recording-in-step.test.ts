import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import {
  audibleHands,
  recordingPlay,
  startLoop,
  type RecordingPlay,
  type Rubato,
} from '@/shared/lib/schedule'
import { syncMap, syncMarks } from '@/shared/lib/schedule/recording'
import { arrangePiece, ownChoice } from './arrange-piece'
import { catalogEntries } from './selectors'
import { isPiece } from './types'

const TEMPO = 92
const sync = [
  { bar: 1, at: 1.5 },
  { bar: 2, at: 4.25 },
  { bar: 4, at: 9 },
]

const heardAt = ({ legs }: RecordingPlay, time: number): number => {
  const leg = legs.findLast((each) => each.at <= time + 1e-6)
  return leg ? leg.offset + (time - leg.at) * leg.rate : NaN
}

function furthestOff(rubato: Rubato): { readonly song: string; readonly seconds: number } {
  return catalogEntries()
    .filter(isPiece)
    .map((piece) => {
      const performance = arrangePiece(piece, ownChoice(piece), catalogPatterns, { unfold: true })
      const bars = performance.bars.map((bar) => bar.startTick)
      const [pass] = startLoop(
        performance,
        {
          hands: audibleHands('both'),
          tempo: TEMPO,
          range: { from: 0, to: performance.totalTicks },
          fromTick: 0,
          rubato,
          finalGap: 2,
        },
        10,
      ).passes
      if (!pass) return { song: piece.id, seconds: Infinity }
      const recording = { id: 'r1', src: 'a.m4a', sync }
      const play = recordingPlay({ recording, semitones: 0, tempo: TEMPO, bars }, pass)
      const map = syncMap(syncMarks(sync, bars), TEMPO)
      const onBeats = pass.cues.filter(
        ({ tick }) => (tick - (bars.findLast((bar) => bar <= tick) ?? 0)) % TICKS_PER_BEAT === 0,
      )
      const off = onBeats.map(({ tick, at }) =>
        Math.abs(heardAt(play, pass.start + at) - map.secondsAt(tick)),
      )
      return { song: piece.id, seconds: Math.max(0, ...off) }
    })
    .reduce((worst, each) => (each.seconds > worst.seconds ? each : worst))
}

describe('a recording with the score, over every song in the catalog', () => {
  it.each(['meccanico', 'molto'] as const)('meets every beat, played %s', (rubato) => {
    const worst = furthestOff(rubato)
    expect(worst.seconds, worst.song).toBeLessThan(0.001)
  })
})
