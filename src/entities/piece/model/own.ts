import { plainText } from '@/shared/lib'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { LocalText } from '@/shared/i18n'
import type { PieceMusic } from './music'

export type OwnSongId = `my-${number}`

export interface OwnSong extends PieceMusic {
  readonly id: OwnSongId
  readonly title: string
  readonly author?: string
  readonly publicId?: string
  readonly note?: LocalText
  readonly added: string
}

export const TITLE_MAX = 80

export const PIECE_TEMPO = { min: 20, max: 300 } as const

export function tempoUpTo(tempo: number, to: number | null | undefined): number | undefined {
  if (to === null || to === undefined || !Number.isFinite(to)) return undefined
  const kept = Math.round(to * TICKS_PER_BEAT) / TICKS_PER_BEAT
  return kept > tempo && kept <= PIECE_TEMPO.max ? kept : undefined
}

const OWN_ID = /^my-[1-9]\d*$/

export const isOwnSongId = (value: unknown): value is OwnSongId =>
  typeof value === 'string' && OWN_ID.test(value)

export const ownSongId = (number: number): OwnSongId => `my-${number}`

export const ownSongNumber = (id: OwnSongId): number => Number(id.slice(3))

export function songTitle(text: string): string | null {
  const title = plainText(text)
  return title.length > 0 && title.length <= TITLE_MAX ? title : null
}
