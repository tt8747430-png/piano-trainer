import type { NoteHand } from '@/shared/lib/arrangement'
import { isSingleStaff, isStaffId, singleStaff, type StaffId } from '@/shared/lib/notation'

export type TrackId = StaffId | 'recording'

export interface TrackChoice {
  readonly play: boolean
  readonly show: boolean
  readonly half?: true
}

export type TrackSound = 'full' | 'half' | 'muted'

export const HALF_GAIN = 0.5

export type PlayerStaves = Readonly<Partial<Record<TrackId, TrackChoice>>>

const ALL_ON: TrackChoice = { play: true, show: true }

const isTrackId = (value: string): value is TrackId => value === 'recording' || isStaffId(value)

const changedTracks = (staves: PlayerStaves): TrackId[] => Object.keys(staves).filter(isTrackId)

export const trackOf = (staves: PlayerStaves, id: TrackId): TrackChoice => staves[id] ?? ALL_ON

const kept = (staves: PlayerStaves, id: TrackId, choice: TrackChoice): PlayerStaves => {
  const { [id]: _left, ...others } = staves
  return choice.play && choice.show && !choice.half ? others : { ...others, [id]: choice }
}

export function withTrack(
  staves: PlayerStaves,
  id: TrackId,
  change: Partial<TrackChoice>,
): PlayerStaves {
  const { half, ...rest } = { ...trackOf(staves, id), ...change }
  return kept(staves, id, half && rest.play ? { ...rest, half } : rest)
}

export const soundOf = (staves: PlayerStaves, id: TrackId): TrackSound => {
  const track = trackOf(staves, id)
  return !track.play ? 'muted' : track.half ? 'half' : 'full'
}

const NEXT_SOUND: Readonly<Record<TrackSound, TrackSound>> = {
  full: 'half',
  half: 'muted',
  muted: 'full',
}

export function withNextSound(staves: PlayerStaves, id: TrackId): PlayerStaves {
  const next = NEXT_SOUND[soundOf(staves, id)]
  const { show } = trackOf(staves, id)
  return kept(
    staves,
    id,
    next === 'half' ? { play: true, show, half: true } : { play: next === 'full', show },
  )
}

const CODES: Readonly<Record<'treble' | 'bass' | 'recording', string>> = {
  treble: 'u',
  bass: 'l',
  recording: 'r',
}
const TOKEN = /^(u|l|r|t\d+)([01h])s([01])$/

const idOf = (code: string): TrackId =>
  code === 'u'
    ? 'treble'
    : code === 'l'
      ? 'bass'
      : code === 'r'
        ? 'recording'
        : singleStaff(Number(code.slice(1)))
const codeOf = (id: TrackId): string => (isSingleStaff(id) ? `t${id.slice(5)}` : CODES[id])

const rank = (id: TrackId): number =>
  isSingleStaff(id) ? Number(id.slice(5)) : 100 + ['treble', 'bass', 'recording'].indexOf(id)

const tokens = (param: string): string[] => param.split(',')

export function isStavesParam(value: unknown): value is string {
  if (typeof value !== 'string' || value === '') return false
  const codes = tokens(value).map((token) => TOKEN.exec(token)?.[1])
  return codes.every((code) => code !== undefined) && new Set(codes).size === codes.length
}

export function readStaves(param: string | undefined): PlayerStaves {
  if (!isStavesParam(param)) return {}
  return Object.fromEntries(
    tokens(param).map((token) => {
      const [, code = '', play, show] = TOKEN.exec(token) ?? []
      return [
        idOf(code),
        { play: play !== '0', show: show === '1', ...(play === 'h' ? { half: true } : {}) },
      ]
    }),
  )
}

export function stavesParam(staves: PlayerStaves): string | undefined {
  const written = changedTracks(staves)
    .sort((a, b) => rank(a) - rank(b))
    .map((id) => {
      const { play, show, half } = trackOf(staves, id)
      return `${codeOf(id)}${half ? 'h' : play ? 1 : 0}s${show ? 1 : 0}`
    })
  return written.length > 0 ? written.join(',') : undefined
}

export const hiddenStaves = (staves: PlayerStaves): StaffId[] =>
  changedTracks(staves)
    .filter((id): id is StaffId => id !== 'recording' && !trackOf(staves, id).show)
    .sort((a, b) => rank(a) - rank(b))

const withTracks = (
  staves: PlayerStaves,
  ids: readonly TrackId[],
  change: (id: TrackId) => Partial<TrackChoice>,
): PlayerStaves => ids.reduce((kept, id) => withTrack(kept, id, change(id)), staves)

export const allPlay = (staves: PlayerStaves, tracks: readonly TrackId[]): boolean =>
  tracks.every((id) => trackOf(staves, id).play)

export const withAllPlaying = (
  staves: PlayerStaves,
  tracks: readonly TrackId[],
  play: boolean,
): PlayerStaves => withTracks(staves, tracks, () => ({ play }))

const choiceOf = (by: keyof TrackChoice, on: boolean): Partial<TrackChoice> =>
  by === 'play' ? { play: on } : { show: on }

export const isSolo = (
  staves: PlayerStaves,
  soloed: readonly TrackId[],
  tracks: readonly TrackId[],
  by: keyof TrackChoice = 'play',
): boolean => tracks.every((id) => trackOf(staves, id)[by] === soloed.includes(id))

export function withSolo(
  staves: PlayerStaves,
  soloed: readonly TrackId[],
  tracks: readonly TrackId[],
  by: keyof TrackChoice = 'play',
): PlayerStaves {
  if (isSolo(staves, soloed, tracks, by))
    return withTracks(staves, tracks, () => choiceOf(by, true))
  return withTracks(staves, tracks, (id) => choiceOf(by, soloed.includes(id)))
}

export function withShown(
  staves: PlayerStaves,
  ids: readonly TrackId[],
  show: boolean,
  tracks: readonly TrackId[],
): PlayerStaves {
  const next = withTracks(staves, ids, () => ({ show }))
  return tracks.some((id) => trackOf(next, id).show) ? next : staves
}

export function movedStaves(staves: PlayerStaves, from: number, to: number | null): PlayerStaves {
  const placeOf = (at: number): number | null => {
    if (to === null) return at === from ? null : at > from ? at - 1 : at
    if (at === from) return to
    if (from < at && at <= to) return at - 1
    if (to <= at && at < from) return at + 1
    return at
  }
  return Object.fromEntries(
    changedTracks(staves).flatMap((id): [TrackId, TrackChoice | undefined][] => {
      if (!isSingleStaff(id)) return [[id, staves[id]]]
      const place = placeOf(Number(id.slice(5)))
      return place === null ? [] : [[singleStaff(place), staves[id]]]
    }),
  )
}

export const orderedStaves = (staves: PlayerStaves, order: readonly number[]): PlayerStaves =>
  Object.fromEntries(
    changedTracks(staves).map((id): [TrackId, TrackChoice | undefined] => [
      isSingleStaff(id) ? singleStaff(order.indexOf(Number(id.slice(5)))) : id,
      staves[id],
    ]),
  )

export const noteStaff = (note: { readonly hand: NoteHand; readonly staff?: number }): StaffId =>
  note.hand === 'rh' ? 'treble' : note.hand === 'lh' ? 'bass' : singleStaff(note.staff ?? 0)
