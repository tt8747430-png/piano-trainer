import type { PlacedNote } from '@piano/music/arrangement'
import {
  CLEFS,
  PIANO,
  voiceNumbered,
  type Clef,
  type Finger,
  type BarClefs,
  type Courtesy,
  type OtherVoice,
  type PlacedRest,
  type RestMarks,
  type Tick,
  type Crossing,
} from '@piano/music'
import { readBeats, ticksIn } from './beats'
import { ContentError, type ContentPosition } from './content-error'
import { readMarks } from './note-marks'
import { readPitch } from './note-text'
import type { ChartPiece, Hands } from './types'

export const HAND_IDS = ['rh', 'lh'] as const satisfies readonly (keyof Hands)[]
export type HandId = (typeof HAND_IDS)[number]

export interface HandBar {
  readonly ticks: Tick
  readonly position: ContentPosition
}

export type ReadHands = Partial<Record<HandId, readonly (readonly PlacedNote[] | null)[]>>

const HAND_NAMES: Readonly<Record<HandId, string>> = {
  rh: 'the right hand',
  lh: 'the left hand',
}
const FINGERS: ReadonlyMap<string, Finger> = new Map([
  ['1', 1],
  ['2', 2],
  ['3', 3],
  ['4', 4],
  ['5', 5],
])
export const NOTE_TOKEN = /^([^/@[\]]+)\/([^/@[\]]+)(?:@([^[\]]+))?(?:\[([^\]]*)\])?$/

type Fail = (problem: string) => never

const MARKS = /\[[^\]]*\]/g
const VOICE_TOKEN = /^v(\d):/
export const voiceToken = (voice: OtherVoice): string => `v${voice}:`

export function splitVoice(written: string): {
  readonly voice?: OtherVoice
  readonly token: string
} {
  const [prefix, number = ''] = VOICE_TOKEN.exec(written) ?? []
  const voice = voiceNumbered(number)
  return prefix === undefined || voice === undefined || voice === 1
    ? { token: written }
    : { voice, token: written.slice(prefix.length) }
}

export const CROSS_MARK = '*'
export const CROSS_UP_MARK = '*u'

const COURTESY_MARKS = [
  { mark: '??', courtesy: 'square' },
  { mark: '?', courtesy: true },
] as const satisfies readonly { mark: string; courtesy: Courtesy }[]

export const courtesyMark = (courtesy: Courtesy | undefined): string =>
  COURTESY_MARKS.find((each) => each.courtesy === courtesy)?.mark ?? ''

export const CLEF_TOKEN = 'clef:'

function splitClef(entry: string): { readonly clef: string | null; readonly rest: string } {
  const [first = '', ...rest] = entry.split(/\s+/).filter(Boolean)
  return first.startsWith(CLEF_TOKEN)
    ? { clef: first.slice(CLEF_TOKEN.length), rest: rest.join(' ') }
    : { clef: null, rest: entry }
}

function readPitches(
  text: string,
  crossing: Crossing,
  upward = false,
): Omit<PlacedNote, 'startTick' | 'durationTicks'>[] | null {
  const pitches = text.split('+').map((written) => {
    const [marked = '', finger, ...extra] = written.split('^')
    const up = upward && marked.endsWith(CROSS_UP_MARK)
    const crossed = up || marked.endsWith(CROSS_MARK)
    const placed = up
      ? marked.slice(0, -CROSS_UP_MARK.length)
      : crossed
        ? marked.slice(0, -CROSS_MARK.length)
        : marked
    const bracketed = COURTESY_MARKS.find(({ mark }) => placed.endsWith(mark))
    const read = readPitch(bracketed ? placed.slice(0, -bracketed.mark.length) : placed)
    const pitch = read && read.midi >= PIANO.from && read.midi <= PIANO.to ? read : null
    const fingered = finger === undefined ? undefined : FINGERS.get(finger)
    if (!pitch || extra.length > 0 || (finger !== undefined && fingered === undefined)) return null
    const note = {
      ...pitch,
      ...(crossed ? { cross: up ? 'above' : crossing } : {}),
      ...(bracketed ? { courtesy: bracketed.courtesy } : {}),
    }
    return fingered === undefined ? note : { ...note, finger: fingered }
  })
  return pitches.every((pitch) => pitch !== null) ? pitches : null
}

interface TokenReading {
  readonly crossing: Crossing
  readonly upward?: boolean
  readonly latest?: number
  readonly unreadable: () => never
}

interface NoteToken {
  readonly token: string
  readonly startTick: Tick
  readonly next: Tick
  readonly notes: readonly PlacedNote[]
  readonly rest?: RestMarks
}

export function readNoteToken(
  written: string,
  running: Tick,
  { crossing, upward, latest, unreadable }: TokenReading,
): NoteToken {
  const { voice, token } = splitVoice(written)
  const [, pitches = '', beatsText = '', atText, marksText] = NOTE_TOKEN.exec(token) ?? unreadable()
  const marks = marksText === undefined ? undefined : (readMarks(marksText) ?? unreadable())
  const isRest = pitches === 'r'
  if (voice !== undefined && (atText === undefined || (isRest && !marks))) unreadable()
  const beats = readBeats(beatsText, Infinity)
  const durationTicks = (beats === null ? null : ticksIn(beats)) ?? unreadable()
  const at = atText === undefined ? null : readBeats(atText, latest)
  const atTicks = at === null || at < 1 ? null : ticksIn(at - 1)
  if (atText !== undefined && atTicks === null) unreadable()
  const startTick = atTicks ?? running
  const placed = { startTick, durationTicks, ...(voice === undefined ? {} : { voice }) }
  const stays = voice !== undefined || (isRest && marks !== undefined && atText !== undefined)
  const played = isRest ? [] : (readPitches(pitches, crossing, upward) ?? unreadable())
  return {
    token,
    startTick,
    next: stays ? running : startTick + durationTicks,
    notes: played.map((pitch) => ({ ...pitch, ...placed, ...(marks ? { marks } : {}) })),
    ...(isRest && marks ? { rest: { ...placed, marks } } : {}),
  }
}

function readBar(
  entry: string,
  bar: HandBar,
  hand: HandId,
  fail: Fail,
  rests: RestMarks[],
): PlacedNote[] {
  const tokens = entry.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) fail(`${HAND_NAMES[hand]} has an empty bar: write - for the pattern`)
  const reads = { crossing: hand === 'rh' ? 'below' : 'above' } as const
  const notes: PlacedNote[] = []
  let running: Tick = 0
  for (const written of tokens) {
    const unreadable: () => never = () => fail(`${HAND_NAMES[hand]} cannot read "${written}"`)
    const read = readNoteToken(written, running, { ...reads, unreadable })
    if (read.startTick >= bar.ticks)
      fail(`${HAND_NAMES[hand]}'s "${read.token}" starts past its bar's end`)
    notes.push(...read.notes)
    if (read.rest) rests.push(read.rest)
    running = read.next
  }
  return notes
}

function checkHeld(
  bars: readonly HandBar[],
  read: readonly (readonly PlacedNote[] | null)[],
  hand: HandId,
  failAt: (position: ContentPosition) => Fail,
) {
  read.forEach((notes, index) => {
    const bar = bars[index]
    if (!notes || !bar) return
    const fail: Fail = failAt(bar.position)
    const longest = Math.max(0, ...notes.map((n) => n.startTick + n.durationTicks))
    let left = longest - bar.ticks
    for (let next = index + 1; left > 0; next++) {
      const after = bars[next]
      if (!after) fail(`${HAND_NAMES[hand]} holds a note past the piece's end`)
      if (read[next] === null) fail(`${HAND_NAMES[hand]} holds a note into a bar the pattern plays`)
      left -= after.ticks
    }
  })
}

export function parseHandClefs(
  piece: ChartPiece,
  bars: readonly HandBar[],
): (BarClefs | undefined)[] {
  const clefs: { -readonly [H in HandId]?: Clef }[] = bars.map(() => ({}))
  for (const hand of HAND_IDS) {
    piece.hands?.[hand]?.split('|').forEach((entry, index) => {
      const { clef } = splitClef(entry.trim())
      if (clef === null) return
      const known = CLEFS.find((each) => each === clef)
      if (!known)
        throw new ContentError(
          piece.id,
          bars[index]?.position ?? {},
          `${HAND_NAMES[hand]} has no clef "${clef}"`,
        )
      const bar = clefs[index]
      if (bar) bar[hand] = known
    })
  }
  return clefs.map((bar) => (Object.keys(bar).length > 0 ? bar : undefined))
}

export function parseHands(
  piece: ChartPiece,
  bars: readonly HandBar[],
  rests: PlacedRest[] = [],
): ReadHands {
  const failAt =
    (position: ContentPosition): Fail =>
    (problem) => {
      throw new ContentError(piece.id, position, problem)
    }
  const read: ReadHands = {}
  for (const hand of HAND_IDS) {
    const text = piece.hands?.[hand]
    if (text === undefined) continue
    const entries = text.split('|').map((entry) => entry.trim())
    if (entries.length !== bars.length) {
      failAt({})(
        `${HAND_NAMES[hand]} has ${entries.length} bar entries for a chart of ${bars.length} bars`,
      )
    }
    let start: Tick = 0
    const notes = entries.map((written, index) => {
      const bar = bars[index]
      const origin = start
      start += bar?.ticks ?? 0
      const entry = splitClef(written).rest
      if (!bar || entry === '-') return null
      const marked: RestMarks[] = []
      const read = readBar(entry, bar, hand, failAt(bar.position), marked)
      rests.push(...marked.map((rest) => ({ ...rest, startTick: origin + rest.startTick, hand })))
      return read
    })
    checkHeld(bars, notes, hand, failAt)
    if (notes.some((bar) => bar !== null)) read[hand] = notes
  }
  return read
}

export interface OpeningHand {
  readonly clef: Clef | null
  readonly bars: readonly { readonly startTick: Tick }[]
  readonly notes: readonly PlacedNote[]
}

export function readOpeningHand(text: string, barTicks: Tick): OpeningHand | null {
  const fail: Fail = (problem) => {
    throw new ContentError('opening', {}, problem)
  }
  try {
    const read = text
      .replace(MARKS, '')
      .split('|')
      .map((written) => {
        const { clef, rest } = splitClef(written.trim())
        const bar = { ticks: Infinity, position: {} }
        return {
          clef: CLEFS.find((each) => each === clef),
          notes: rest === '-' ? [] : readBar(rest, bar, 'rh', fail, []),
        }
      })
    const first = read.findIndex(({ notes }) => notes.length > 0)
    if (first < 0) return null
    const played = read.slice(first)
    return {
      clef: read.slice(0, first + 1).findLast(({ clef }) => clef)?.clef ?? null,
      bars: played.map((_, at) => ({ startTick: at * barTicks })),
      notes: played.flatMap(({ notes }, at) =>
        notes.map((note) => ({ ...note, startTick: at * barTicks + note.startTick })),
      ),
    }
  } catch (error) {
    if (error instanceof ContentError) return null
    throw error
  }
}
