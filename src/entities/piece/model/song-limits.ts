import { plainText } from '@/shared/lib'
import { PIECE_TEMPO, TICKS_PER_BEAT } from '@piano/music'

export const TITLE_MAX = 80
export const ABOUT_MAX = 2000
export const TEMPO_TEXT_MAX = 40
export const SECTION_WORDS_MAX = 40

export const isTempo = (value: unknown): value is number =>
  typeof value === 'number' &&
  Math.abs(value * TICKS_PER_BEAT - Math.round(value * TICKS_PER_BEAT)) < 1e-6 &&
  value >= PIECE_TEMPO.min &&
  value <= PIECE_TEMPO.max

export const keptTempo = (tempo: number): number =>
  Math.min(PIECE_TEMPO.max, Math.max(PIECE_TEMPO.min, tempo))

export function tempoUpTo(tempo: number, to: number | null | undefined): number | undefined {
  if (to === null || to === undefined || !Number.isFinite(to)) return undefined
  const kept = Math.round(to * TICKS_PER_BEAT) / TICKS_PER_BEAT
  return kept > tempo && kept <= PIECE_TEMPO.max ? kept : undefined
}

export function songTitle(text: string): string | null {
  const title = plainText(text)
  return title.length > 0 && title.length <= TITLE_MAX ? title : null
}
