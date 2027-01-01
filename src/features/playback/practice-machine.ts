import { beatGroupAtTick } from './written-place'
import type { Hands, Midi, Tick } from '@piano/music'
import { noteStaff } from '@/entities/piece'
import { isAsked, playedBy, type Performance } from '@piano/music/arrangement'
import type { StaffId } from '@piano/music/notation'
import { audibleHands, type Audible } from '@/shared/lib/schedule'
import type { BeatGroupRange } from './loop'
import {
  followsClock,
  followsPlayer,
  tapsRhythm,
  waitsForNotes,
  type PracticeMode,
} from './practice-mode'
import { writtenBarOf } from './written-bar'

type Outcome = 'waiting' | 'correct' | 'wrong' | 'finished'

export interface PracticeState {
  readonly performance: Performance
  readonly mode: PracticeMode
  readonly hands: Hands
  readonly mine: readonly StaffId[] | null
  readonly loop: BeatGroupRange | null
  readonly beatGroup: number
  readonly startedAt: number
  readonly arrival: number
  readonly playing: boolean
  readonly expected: readonly Midi[]
  readonly received: readonly Midi[]
  readonly ahead: readonly Midi[]
  readonly outcome: Outcome
  readonly wrong: Midi | null
  readonly wrongHere: readonly Midi[]
  readonly slips: Readonly<Partial<Record<number, number>>>
  readonly pauses: Readonly<Partial<Record<number, number>>>
  readonly played: Readonly<Partial<Record<number, number>>>
  readonly passes: number
  readonly finishes: number
  readonly lastPassSlips: Readonly<Partial<Record<number, number>>> | null
  readonly lastPassPauses: Readonly<Partial<Record<number, number>>> | null
  readonly skipped: boolean
}

export type PracticeEvent =
  | {
      readonly type: 'configure'
      readonly performance: Performance
      readonly mode: PracticeMode
      readonly hands: Hands
      readonly mine?: readonly StaffId[] | null
      readonly loop: BeatGroupRange | null
    }
  | { readonly type: 'play' }
  | { readonly type: 'stop' }
  | { readonly type: 'end' }
  | { readonly type: 'reach'; readonly beatGroup: number }
  | { readonly type: 'next' }
  | { readonly type: 'skip' }
  | { readonly type: 'advance'; readonly arrival: number }
  | { readonly type: 'prev' }
  | { readonly type: 'back' }
  | { readonly type: 'jumpToBeatGroup'; readonly beatGroup: number }
  | { readonly type: 'noteOn'; readonly midi: Midi }
  | { readonly type: 'pause' }

export const practisedHands = (hands: Hands): Audible => ({ ...audibleHands(hands), staff: false })

export function accompanyingHands(hands: Hands): Audible {
  const practised = practisedHands(hands)
  return { rh: !practised.rh, lh: !practised.lh, staff: true }
}

export type Practised = Pick<PracticeState, 'hands' | 'mine'>

export function practisedBy({
  hands,
  mine,
}: Practised): (note: Performance['notes'][number]) => boolean {
  if (mine) return (note) => mine.includes(noteStaff(note))
  const practised = practisedHands(hands)
  return (note) => practised[playedBy(note)]
}

export const tappedBy = (by: Practised): ((note: Performance['notes'][number]) => boolean) =>
  by.mine === null && by.hands === 'both' ? () => true : practisedBy(by)

function expectedAt(performance: Performance, beatGroup: number, by: Practised): Midi[] {
  const practised = practisedBy(by)
  const keys = new Set<Midi>()
  for (const index of performance.beatGroups[beatGroup]?.notes ?? []) {
    const played = performance.notes[index]
    if (played && isAsked(played) && practised(played)) keys.add(played.midi)
  }
  return [...keys].sort((a, b) => a - b)
}

const bounds = (state: Pick<PracticeState, 'performance' | 'loop'>): BeatGroupRange =>
  state.loop ?? { first: 0, last: Math.max(0, state.performance.beatGroups.length - 1) }

function barPlacedAt(performance: Performance, tick: Tick) {
  const index = Math.max(
    0,
    performance.bars.findLastIndex((bar) => bar.startTick <= tick),
  )
  return {
    written: writtenBarOf(performance, index),
    into: tick - (performance.bars[index]?.startTick ?? 0),
  }
}

function sameMoment(from: PracticeState, to: PracticeState, beatGroup: number): number {
  if (from.performance === to.performance) return beatGroup
  const tick = from.performance.beatGroups[beatGroup]?.tick ?? 0
  if (from.performance.bars.length === to.performance.bars.length)
    return beatGroupAtTick(to.performance, tick)
  const bar = barPlacedAt(from.performance, tick)
  const same = to.performance.bars.find(
    (_, index) => writtenBarOf(to.performance, index) === bar.written,
  )
  return beatGroupAtTick(to.performance, same ? same.startTick + bar.into : tick)
}

const barOf = ({ performance }: PracticeState, beatGroup: number) =>
  performance.beatGroups[beatGroup]?.bar ?? 0

export function backTarget(state: PracticeState): number {
  const { first } = bounds(state)
  const start = clamp(state, state.startedAt)
  const leftStart = state.playing
    ? barOf(state, state.beatGroup) > barOf(state, start)
    : state.beatGroup > start
  return leftStart ? start : first
}

const clamp = (state: PracticeState, beatGroup: number) => {
  const { first, last } = bounds(state)
  return Math.min(last, Math.max(first, beatGroup))
}

function moveTo(state: PracticeState, beatGroup: number): PracticeState {
  return {
    ...state,
    beatGroup,
    slips: beatGroup === bounds(state).first ? {} : state.slips,
    pauses: beatGroup === bounds(state).first ? {} : state.pauses,
    played: beatGroup === bounds(state).first ? {} : state.played,
    skipped: beatGroup === bounds(state).first ? false : state.skipped,
    arrival: state.arrival + 1,
    expected: waitsForNotes(state.mode) ? expectedAt(state.performance, beatGroup, state) : [],
    received: [],
    ahead: [],
    outcome: 'waiting',
    wrong: null,
    wrongHere: [],
  }
}

const isComplete = (expected: readonly Midi[], received: readonly Midi[]) =>
  expected.every((key) => received.includes(key))

function advance(state: PracticeState): PracticeState {
  const moved = next(state.outcome === 'correct' ? answered(state) : state)
  if (moved.outcome === 'finished' || state.ahead.length === 0) return moved
  if (moved.expected.length === 0) return { ...moved, ahead: state.ahead }
  return playedEarly(moved, state.ahead)
}

function playedEarly(state: PracticeState, keys: readonly Midi[]): PracticeState {
  const received: Midi[] = []
  for (const [at, key] of keys.entries()) {
    if (state.expected.includes(key)) received.push(key)
    if (isComplete(state.expected, received))
      return { ...state, received, ahead: keys.slice(at + 1), outcome: 'correct' }
  }
  return { ...state, received }
}

function playedOnward(state: PracticeState, key: Midi): PracticeState {
  const onward = state.outcome === 'correct' ? advance(state) : state
  return onward !== state && onward.outcome === 'waiting' && onward.expected.includes(key)
    ? noteOn(onward, key)
    : { ...state, ahead: [...state.ahead, key] }
}

export function initialPractice(
  performance: Performance,
  mode: PracticeMode,
  hands: Hands,
  loop: BeatGroupRange | null = null,
  mine: readonly StaffId[] | null = null,
): PracticeState {
  const state: PracticeState = {
    performance,
    mode,
    hands,
    mine,
    loop,
    beatGroup: 0,
    startedAt: 0,
    arrival: 0,
    playing: false,
    expected: [],
    received: [],
    ahead: [],
    outcome: 'waiting',
    wrong: null,
    wrongHere: [],
    slips: {},
    pauses: {},
    played: {},
    passes: 0,
    finishes: 0,
    lastPassSlips: null,
    lastPassPauses: null,
    skipped: false,
  }
  return moveTo(state, bounds(state).first)
}

function answered(state: PracticeState): PracticeState {
  const bar = barOf(state, state.beatGroup)
  return { ...state, played: { ...state.played, [bar]: (state.played[bar] ?? 0) + 1 } }
}

function next(state: PracticeState): PracticeState {
  if (state.performance.beatGroups.length === 0) return state
  const { first, last } = bounds(state)
  if (state.beatGroup < last) return moveTo(state, state.beatGroup + 1)
  const answers = Object.keys(state.played).length > 0
  const played = waitsForNotes(state.mode) && state.playing && !state.skipped && answers
  const passes = played ? state.passes + 1 : state.passes
  const lastPassSlips = played ? state.slips : state.lastPassSlips
  const lastPassPauses = played ? state.pauses : state.lastPassPauses
  if (followsClock(state.mode) || state.loop)
    return { ...moveTo(state, first), passes, lastPassSlips, lastPassPauses }
  return {
    ...state,
    passes,
    finishes: state.finishes + 1,
    lastPassSlips,
    lastPassPauses,
    playing: false,
    expected: [],
    received: [],
    ahead: [],
    outcome: 'finished',
    wrong: null,
    wrongHere: [],
  }
}

function staysAtEnd(state: PracticeState): boolean {
  if (!waitsForNotes(state.mode) || state.loop || state.beatGroup < bounds(state).last) return false
  return !state.playing || Object.keys(state.played).length === 0
}

function prev(state: PracticeState): PracticeState {
  if (state.performance.beatGroups.length === 0) return state
  const { first, last } = bounds(state)
  if (state.beatGroup > first) return moveTo(state, state.beatGroup - 1)
  return moveTo(state, waitsForNotes(state.mode) ? first : last)
}

function accompaniedAt(performance: Performance, beatGroup: number, by: Practised): Midi[] {
  const practised = practisedBy(by)
  return (performance.beatGroups[beatGroup]?.notes ?? []).flatMap((index) => {
    const played = performance.notes[index]
    return played && isAsked(played) && !practised(played) ? [played.midi] : []
  })
}

export const askedOf = (state: PracticeState): readonly Midi[] =>
  expectedAt(state.performance, state.beatGroup, state)

export const asksNothingNext = (state: PracticeState): boolean => {
  const onward = advance(state)
  return onward.outcome === 'waiting' && onward.expected.length === 0
}

export const beginsFollowing = (state: PracticeState, key: Midi): boolean =>
  followsPlayer(state.mode) && state.outcome !== 'finished' && askedOf(state).includes(key)

function noteOn(given: PracticeState, key: Midi): PracticeState {
  if (!given.playing && beginsFollowing(given, key))
    return { ...given, playing: true, startedAt: given.beatGroup }
  if (!waitsForNotes(given.mode) || given.outcome === 'finished') return given
  if (!given.playing && !given.expected.includes(key)) return given
  const state = given.playing ? given : { ...given, playing: true, startedAt: given.beatGroup }
  if (state.outcome === 'correct' || state.expected.length === 0) return playedOnward(state, key)
  if (!state.expected.includes(key)) {
    if (accompaniedAt(state.performance, state.beatGroup, state).includes(key)) return state
    if (state.wrongHere.includes(key)) return { ...state, outcome: 'wrong', wrong: key }
    const bar = state.performance.beatGroups[state.beatGroup]?.bar ?? 0
    const first = state.wrongHere.length === 0
    const slips = first ? { ...state.slips, [bar]: (state.slips[bar] ?? 0) + 1 } : state.slips
    return { ...state, outcome: 'wrong', wrong: key, wrongHere: [...state.wrongHere, key], slips }
  }
  const received = state.received.includes(key) ? state.received : [...state.received, key]
  const outcome = isComplete(state.expected, received) ? 'correct' : 'waiting'
  return { ...state, received, outcome, wrong: null }
}

export function practiceReducer(state: PracticeState, event: PracticeEvent): PracticeState {
  switch (event.type) {
    case 'configure': {
      const configured: PracticeState = {
        ...state,
        startedAt: 0,
        performance: event.performance,
        mode: event.mode,
        hands: event.hands,
        mine: event.mine ?? null,
        loop: event.loop,
        playing: state.playing && event.mode === state.mode,
        slips: {},
        pauses: {},
        played: {},
        skipped: true,
      }
      if (state.outcome === 'finished') return moveTo(configured, bounds(configured).first)
      const { loop } = configured
      const at = sameMoment(state, configured, state.beatGroup)
      const atItsStart = state.loop !== null && state.beatGroup === state.loop.first
      const outside = loop !== null && (atItsStart || at < loop.first || at > loop.last)
      return moveTo(
        { ...configured, startedAt: sameMoment(state, configured, state.startedAt) },
        outside ? loop.first : clamp(configured, at),
      )
    }
    case 'play':
      return state.outcome === 'finished'
        ? { ...moveTo(state, bounds(state).first), playing: true, startedAt: bounds(state).first }
        : { ...state, playing: true, startedAt: state.beatGroup }
    case 'stop':
      return state.playing
        ? {
            ...state,
            playing: false,
            wrong: null,
            outcome: state.outcome === 'wrong' ? 'waiting' : state.outcome,
          }
        : state
    case 'end':
      if (!tapsRhythm(state.mode))
        return state.playing ? { ...moveTo(state, bounds(state).first), playing: false } : state
      return state.playing
        ? {
            ...state,
            playing: false,
            outcome: 'finished',
            passes: state.passes + 1,
            finishes: state.finishes + 1,
            lastPassSlips: null,
            lastPassPauses: null,
          }
        : state
    case 'reach': {
      const moves =
        event.beatGroup !== state.beatGroup &&
        Number.isInteger(event.beatGroup) &&
        clamp(state, event.beatGroup) === event.beatGroup
      return followsClock(state.mode) && state.playing && moves
        ? { ...state, beatGroup: event.beatGroup }
        : state
    }
    case 'next':
      return staysAtEnd(state) ? state : next({ ...state, skipped: true })
    case 'skip':
      return next({ ...state, skipped: true })
    case 'advance':
      return event.arrival === state.arrival ? advance(state) : state
    case 'prev':
      return prev(state)
    case 'back':
      return moveTo(state, backTarget(state))
    case 'jumpToBeatGroup': {
      if (event.beatGroup < 0 || event.beatGroup >= state.performance.beatGroups.length)
        return state
      const to = clamp(state, event.beatGroup)
      return moveTo({ ...state, startedAt: to, skipped: state.skipped || to > state.beatGroup }, to)
    }
    case 'noteOn':
      return noteOn(state, event.midi)
    case 'pause': {
      if (!waitsForNotes(state.mode) || state.outcome === 'finished') return state
      if (state.beatGroup === state.startedAt) return state
      const bar = state.performance.beatGroups[state.beatGroup]?.bar ?? 0
      return { ...state, pauses: { ...state.pauses, [bar]: (state.pauses[bar] ?? 0) + 1 } }
    }
  }
}
