import { defaultStyleId } from '@/entities/pattern/@x/piece'
import { isOneOf, isRecord } from '@/shared/lib'
import { TRANSPOSITION_RANGE } from '@/shared/lib/music'
import { KEYBOARD_SOUNDS, type KeyboardSound } from '@/shared/lib/schedule'
import { BAND_TEMPO } from './band-tempo'

export const BAND_PARTS = ['piano', 'bass', 'drums'] as const
export type BandPart = (typeof BAND_PARTS)[number]

export interface PartLevel {
  readonly on: boolean
  readonly level: number
}

export const COUNT_INS = [0, 1, 2] as const
export type CountIn = (typeof COUNT_INS)[number]

export interface SongBand {
  readonly style: string
  readonly piano: PartLevel
  readonly sound: KeyboardSound
  readonly bass: PartLevel
  readonly drums: PartLevel
  readonly countIn: CountIn
  readonly click: boolean
  readonly plays: number
  readonly volume: number
  readonly transpose: number
}

export const BAND_PLAYS = 8
export const TRANSPOSE_RANGE = TRANSPOSITION_RANGE

const PLAYERS: Omit<SongBand, 'style'> = {
  piano: { on: true, level: 80 },
  sound: 'piano',
  bass: { on: true, level: 70 },
  drums: { on: true, level: 70 },
  countIn: 1,
  click: false,
  plays: 0,
  volume: 80,
  transpose: 0,
}

export const defaultBand = (): SongBand => ({ style: defaultStyleId(), ...PLAYERS })

const between = (value: unknown, min: number, max: number, otherwise: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : otherwise

const flag = (value: unknown, otherwise: boolean): boolean =>
  typeof value === 'boolean' ? value : otherwise

function partLevel(saved: unknown, otherwise: PartLevel): PartLevel {
  const part = isRecord(saved) ? saved : {}
  return { on: flag(part.on, otherwise.on), level: between(part.level, 0, 100, otherwise.level) }
}

const isKeyboardSound = isOneOf(KEYBOARD_SOUNDS)

const countIn = (saved: unknown): CountIn =>
  saved === true ? 1 : (COUNT_INS.find((bars) => bars === saved) ?? PLAYERS.countIn)

export const bandTempo = (tempo: unknown, otherwise: number): number =>
  between(tempo, BAND_TEMPO.min, BAND_TEMPO.max, otherwise)

export function bandOf(saved: unknown): SongBand {
  const band = isRecord(saved) ? saved : {}
  const read: SongBand = {
    style: typeof band.style === 'string' && band.style.length > 0 ? band.style : defaultStyleId(),
    piano: partLevel(band.piano, PLAYERS.piano),
    sound: isKeyboardSound(band.sound) ? band.sound : PLAYERS.sound,
    bass: partLevel(band.bass, PLAYERS.bass),
    drums: partLevel(band.drums, PLAYERS.drums),
    countIn: countIn(band.countIn),
    click: band.click === true,
    plays: between(band.plays, 0, BAND_PLAYS, PLAYERS.plays),
    volume: between(band.volume, 0, 100, PLAYERS.volume),
    transpose: between(band.transpose, TRANSPOSE_RANGE.min, TRANSPOSE_RANGE.max, 0),
  }
  return BAND_PARTS.some((part) => read[part].on)
    ? read
    : { ...read, piano: { ...read.piano, on: true } }
}
