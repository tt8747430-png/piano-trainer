import type { CellBar } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'

interface StripName {
  readonly symbols: readonly string[]
  readonly rest: boolean
}

const NOTHING: StripName = { symbols: [], rest: false }
const REST: StripName = { symbols: [], rest: true }

export const playsNoChord = (performance: Performance, played: number): boolean =>
  (performance.bars[played]?.chords.length ?? 0) === 0

export function stripNames(performance: Performance, bars: readonly CellBar[]): StripName[][] {
  let sounding: string | null | undefined
  return bars.map(({ played, cells }) => {
    if (playsNoChord(performance, played)) {
      const turns = sounding !== null
      sounding = null
      return cells.map((_, beat) => (beat === 0 && turns ? REST : NOTHING))
    }
    return cells.map(({ chords }) => {
      const symbols: string[] = []
      for (const chord of chords) {
        const symbol = performance.chords[chord]?.symbol
        if (symbol === undefined || symbol === sounding) continue
        symbols.push(symbol)
        sounding = symbol
      }
      return symbols.length === 0 ? NOTHING : { symbols, rest: false }
    })
  })
}
