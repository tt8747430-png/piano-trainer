import type { StoreApi } from 'zustand/vanilla'
import { PIECE_TEMPO } from '@/entities/piece/@x/take'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { isMeter, midi, PIANO } from '@piano/music'
import { isStaffId, type StaffId } from '@piano/music/notation'
import type { PedalKind } from '@/shared/lib/schedule'
import {
  isTakeId,
  LONGEST_TAKE_MS,
  TAKE_NAME_MAX,
  takeId,
  takeNumber,
  type PedalPress,
  type Take,
  type TakeId,
  type TakeNote,
} from './types'
import { TAKES_STEPS } from './steps'

export const TAKES_STORAGE_KEY = 'pt-takes'
export const TAKES_VERSION = 6

export interface TakesState {
  readonly takes: readonly Take[]
  readonly nextTake: number
}

export type TakesStore = StoreApi<TakesState>

const INITIAL: TakesState = { takes: [], nextTake: 1 }

type SavedNote = readonly [number, number, number, number]
type SavedPress = readonly [number, number] | readonly [number, number, number]

const savedPedal = (kind: unknown): PedalKind | null =>
  kind === undefined ? 'sustain' : kind === 1 ? 'soft' : kind === 2 ? 'sostenuto' : null

const savedPress = ({ pedal, down, up }: PedalPress): SavedPress =>
  pedal === 'sustain' ? [down, up] : [down, up, pedal === 'soft' ? 1 : 2]

const written = ({ notes, pedals, ...take }: Take) => ({
  ...take,
  notes: notes.map((n): SavedNote => [n.midi, n.at, n.held, n.velocity]),
  pedals: pedals.map(savedPress),
})
const write = ({ takes, nextTake }: TakesState) => ({ takes: takes.map(written), nextTake })

export const createTakesStore = (saving: SavingOptions = {}): TakesStore =>
  createSavedStore(
    {
      key: TAKES_STORAGE_KEY,
      version: TAKES_VERSION,
      initial: INITIAL,
      read: sanitize,
      write,
      steps: TAKES_STEPS,
      recover: { discardedBelow: 3, merge: mergeTakes },
    },
    saving,
  )

function mergeTakes(recovered: TakesState, current: TakesState): TakesState {
  const held = new Map(current.takes.map((take) => [take.id, JSON.stringify(take)]))
  let next = Math.max(current.nextTake, recovered.nextTake)
  const added = recovered.takes.flatMap((take): Take[] => {
    const kept = held.get(take.id)
    if (kept === undefined) return [take]
    if (kept === JSON.stringify(take)) return []
    next += 1
    return [{ ...take, id: takeId(next - 1) }]
  })
  const takes = [...current.takes, ...added]
  return { takes, nextTake: Math.max(next, ...takes.map((take) => takeNumber(take.id) + 1)) }
}

const msWithin = (value: unknown, length: number): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= length
    ? Math.round(value)
    : null

function noteOf(saved: unknown, length: number): TakeNote | null {
  if (!Array.isArray(saved) || saved.length !== 4) return null
  const [key, at, held, velocity]: unknown[] = saved
  const onset = msWithin(at, length)
  const holding = onset === null ? null : msWithin(held, length - onset)
  const onPiano =
    typeof key === 'number' && Number.isInteger(key) && key >= PIANO.from && key <= PIANO.to
  const struck =
    typeof velocity === 'number' && Number.isInteger(velocity) && velocity >= 1 && velocity <= 127
  if (!onPiano || !struck || onset === null || holding === null) return null
  return { midi: midi(key), at: onset, held: holding, velocity }
}

function pressOf(saved: unknown, length: number): PedalPress | null {
  if (!Array.isArray(saved) || saved.length < 2 || saved.length > 3) return null
  const [savedDown, savedUp, kind]: unknown[] = saved
  const down = msWithin(savedDown, length)
  const up = msWithin(savedUp, length)
  const pedal = savedPedal(kind)
  return down !== null && up !== null && up >= down && pedal ? { pedal, down, up } : null
}

function stavesOf(saved: unknown): { staves?: readonly StaffId[] } {
  const staves = Array.isArray(saved) ? [...new Set(saved.filter(isStaffId))] : []
  return staves.length > 0 ? { staves } : {}
}

function nameOf(saved: unknown): { name?: string } {
  const name = typeof saved === 'string' ? saved.trim() : ''
  return name.length > 0 && name.length <= TAKE_NAME_MAX ? { name } : {}
}

const barOf = (saved: unknown): number =>
  typeof saved === 'number' && Number.isInteger(saved) && saved >= 1 ? saved : 1

const kept = <T>(saved: unknown, read: (each: unknown) => T | null): T[] =>
  (Array.isArray(saved) ? saved : []).flatMap((each) => {
    const value = read(each)
    return value === null ? [] : [value]
  })

function barsOf(saved: unknown, length: number): number[] | null {
  if (!Array.isArray(saved) || saved[0] !== 0 || saved.length < 2) return null
  const lines = saved.map((each) => msWithin(each, LONGEST_TAKE_MS))
  const rising = lines.every(
    (at, i) => at !== null && (i === 0 || at > (lines[i - 1] ?? Number.POSITIVE_INFINITY)),
  )
  const closing = lines.at(-1)
  return rising && closing != null && closing >= length ? lines.filter((at) => at !== null) : null
}

function writtenOf(saved: unknown): { written?: readonly number[] } {
  if (!Array.isArray(saved) || saved.length === 0) return {}
  const written = saved.filter((each) => Number.isInteger(each) && each >= 0)
  return written.length === saved.length ? { written } : {}
}

function takeOf(saved: unknown): Take | null {
  if (!isRecord(saved)) return null
  const { id, pieceId, fromBar, name, made, tempo, meter, length, notes, pedals, staves } = saved
  const lasting = msWithin(length, LONGEST_TAKE_MS)
  const bars = lasting === null ? null : barsOf(saved.bars, lasting)
  const tempoRead =
    typeof tempo === 'number' &&
    Number.isInteger(tempo) &&
    tempo >= PIECE_TEMPO.min &&
    tempo <= PIECE_TEMPO.max
  if (
    !isTakeId(id) ||
    typeof pieceId !== 'string' ||
    pieceId === '' ||
    typeof made !== 'number' ||
    !Number.isFinite(made) ||
    !tempoRead ||
    !isMeter(meter) ||
    lasting === null ||
    !Array.isArray(notes) ||
    !Array.isArray(pedals) ||
    bars === null
  ) {
    return null
  }
  return {
    id,
    pieceId,
    ...nameOf(name),
    made,
    tempo,
    meter,
    length: lasting,
    notes: kept(notes, (each) => noteOf(each, lasting)),
    pedals: kept(pedals, (each) => pressOf(each, lasting)),
    bars,
    fromBar: barOf(fromBar),
    ...writtenOf(saved.written),
    ...stavesOf(staves),
  }
}

function sanitize(
  persisted: unknown,
  _current: TakesState,
  setAside: (part: unknown) => void,
): TakesState {
  const saved = savedObject<TakesState>(persisted)
  if (isRecord(persisted) && Array.isArray(persisted.free) && persisted.free.length > 0)
    setAside({ free: persisted.free })
  const seen = new Set<TakeId>()
  const once = (take: Take | null): Take | null => {
    if (!take || seen.has(take.id)) return null
    seen.add(take.id)
    return take
  }
  const takes = kept(saved.takes, (each) => once(takeOf(each)))
  const past = Math.max(0, ...takes.map((take) => takeNumber(take.id))) + 1
  const next =
    typeof saved.nextTake === 'number' && Number.isSafeInteger(saved.nextTake) ? saved.nextTake : 1
  return { takes, nextTake: Math.max(next, past, 1) }
}
