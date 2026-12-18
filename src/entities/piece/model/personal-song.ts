import { plainText } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { LocalText } from '@/shared/i18n'
import type { PieceMusic } from './music'

export type PersonalSongId = `my-${number}`

export interface PersonalSong extends PieceMusic {
  readonly id: PersonalSongId
  readonly title: string
  readonly author?: string
  readonly publicId?: string
  readonly note?: LocalText
  readonly added: string
}

export const TITLE_MAX = 80

export const PIECE_TEMPO = { min: 5, max: 999 } as const

export function tempoUpTo(tempo: number, to: number | null | undefined): number | undefined {
  if (to === null || to === undefined || !Number.isFinite(to)) return undefined
  const kept = Math.round(to * TICKS_PER_BEAT) / TICKS_PER_BEAT
  return kept > tempo && kept <= PIECE_TEMPO.max ? kept : undefined
}

const PERSONAL_SONG_ID = /^my-[1-9]\d*$/

export const isPersonalSongId = (value: unknown): value is PersonalSongId =>
  typeof value === 'string' && PERSONAL_SONG_ID.test(value)

export const personalSongId = (number: number): PersonalSongId => `my-${number}`

export const personalSongNumber = (id: PersonalSongId): number => Number(id.slice(3))

export function songTitle(text: string): string | null {
  const title = plainText(text)
  return title.length > 0 && title.length <= TITLE_MAX ? title : null
}
