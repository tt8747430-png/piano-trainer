import type { CellBar } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'

interface StripName {
  readonly symbols: readonly string[]
  readonly rest: boolean
}

const NOTHING: StripName = { symbols: [], rest: false }
const REST: StripName = { symbols: [], rest: true }

export function startsSilent(performance: Performance, played: number): boolean {
  const bar = performance.bars[played]
  const first = bar?.chords[0]
  return first === undefined || performance.chords[first]?.startTick !== bar?.startTick
}

export function stripNames(performance: Performance, bars: readonly CellBar[]): StripName[][] {
  let sounding: string | null | undefined
  return bars.map(({ played, cells }) => {
    const silent = startsSilent(performance, played)
    const rests = silent && sounding !== null
    if (silent) sounding = null
    return cells.map(({ chords }, beat) => {
      const symbols: string[] = []
      for (const chord of chords) {
        const symbol = performance.chords[chord]?.symbol
        if (symbol === undefined || symbol === sounding) continue
        symbols.push(symbol)
        sounding = symbol
      }
      if (symbols.length > 0) return { symbols, rest: false }
      return beat === 0 && rests ? REST : NOTHING
    })
  })
}
