import type { LocalText } from '@/shared/i18n'
import type { PieceMusic } from '../music'
import type { SongBand } from '../song-band'

export type PersonalSongId = `song-${number}`

export interface PersonalSong extends PieceMusic {
  readonly id: PersonalSongId
  readonly title: string
  readonly author?: string
  readonly publicId?: string
  readonly note?: LocalText
  readonly band?: SongBand
  readonly added: string
}

const PERSONAL_SONG_ID = /^song-[1-9]\d*$/

export const isPersonalSongId = (value: unknown): value is PersonalSongId =>
  typeof value === 'string' && PERSONAL_SONG_ID.test(value)

export const personalSongId = (number: number): PersonalSongId => `song-${number}`

export const personalSongNumber = (id: PersonalSongId): number =>
  Number(id.slice(id.indexOf('-') + 1))

const SAVED_SONG = /^my-([1-9]\d*)$/

export function renameSong(id: string): string {
  const number = SAVED_SONG.exec(id)?.[1]
  return number === undefined ? id : personalSongId(Number(number))
}
