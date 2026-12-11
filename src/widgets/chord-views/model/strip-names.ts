import type { CellBar } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'

interface StripName {
  readonly symbols: readonly string[]
  readonly rest: boolean
}

const NOTHING: StripName = { symbols: [], rest: false }
const REST: StripName = { symbols: [], rest: true }

export function stripNames(performance: Performance, bars: readonly CellBar[]): StripName[][] {
  let sounding: string | null | undefined
  return bars.map(({ played, cells }) => {
    if ((performance.bars[played]?.chords.length ?? 0) === 0) {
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
