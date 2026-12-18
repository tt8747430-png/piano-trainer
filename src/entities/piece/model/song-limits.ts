import { plainText } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@/shared/lib/music'

export const TITLE_MAX = 80

export const PIECE_TEMPO = { min: 5, max: 999 } as const

export function tempoUpTo(tempo: number, to: number | null | undefined): number | undefined {
  if (to === null || to === undefined || !Number.isFinite(to)) return undefined
  const kept = Math.round(to * TICKS_PER_BEAT) / TICKS_PER_BEAT
  return kept > tempo && kept <= PIECE_TEMPO.max ? kept : undefined
}

export function songTitle(text: string): string | null {
  const title = plainText(text)
  return title.length > 0 && title.length <= TITLE_MAX ? title : null
}
