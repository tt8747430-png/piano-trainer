import { plainText } from '@/shared/lib'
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

const OWN_ID = /^my-[1-9]\d*$/

export const isOwnSongId = (value: unknown): value is OwnSongId =>
  typeof value === 'string' && OWN_ID.test(value)

export const ownSongId = (number: number): OwnSongId => `my-${number}`

export const ownSongNumber = (id: OwnSongId): number => Number(id.slice(3))

export function songTitle(text: string): string | null {
  const title = plainText(text)
  return title.length > 0 && title.length <= TITLE_MAX ? title : null
}
