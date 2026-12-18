import type { LocalText } from '@/shared/i18n'
import type { PieceMusic } from '../music'

export type PersonalSongId = `my-${number}`

export interface PersonalSong extends PieceMusic {
  readonly id: PersonalSongId
  readonly title: string
  readonly author?: string
  readonly publicId?: string
  readonly note?: LocalText
  readonly added: string
}

const PERSONAL_SONG_ID = /^my-[1-9]\d*$/

export const isPersonalSongId = (value: unknown): value is PersonalSongId =>
  typeof value === 'string' && PERSONAL_SONG_ID.test(value)

export const personalSongId = (number: number): PersonalSongId => `my-${number}`

export const personalSongNumber = (id: PersonalSongId): number => Number(id.slice(3))
