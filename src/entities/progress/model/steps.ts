import { playedKey } from './run-key'
import { renameSong } from '@/entities/piece/@x/progress'
import { renameHref, renameStepId } from '@/entities/views/@x/progress'
import { isRecord, unchangedSave } from '@/shared/lib'

const EXERCISE_TEMPO = /^[a-z][a-z0-9-]*(:[0-9]+)?$/
const KEY_NAME = /^[A-G](#|b)?m?$/
const FIRST_KEY = 'C'

export function temposKeptPerKey(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.tempos)) return saved
  const practised = isRecord(saved.keys)
    ? Object.keys(saved.keys).filter((key) => KEY_NAME.test(key))
    : []
  const keys = practised.length > 0 ? practised : [FIRST_KEY]
  const tempos = Object.entries(saved.tempos).flatMap(([exercise, tempo]) =>
    EXERCISE_TEMPO.test(exercise)
      ? keys.map((key): [string, unknown] => [`${exercise}:${key}`, tempo])
      : [[exercise, tempo]],
  )
  return { ...saved, tempos: Object.fromEntries(tempos) }
}

const withSongPlays = (saved: unknown, change: (play: Record<string, unknown>) => unknown) =>
  isRecord(saved) && isRecord(saved.songs)
    ? {
        ...saved,
        songs: Object.fromEntries(
          Object.entries(saved.songs).map(([id, play]) => [
            id,
            isRecord(play) ? change(play) : play,
          ]),
        ),
      }
    : saved

const placeOf = (value: unknown): number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0

const barsReached = ({ at, played }: Record<string, unknown>): number =>
  Math.max(placeOf(at), ...(Array.isArray(played) ? played.map(placeOf) : [])) + 1

const LONG_AGO = new Date(0).toISOString()

export const songBarsAsReached = (saved: unknown): unknown =>
  withSongPlays(saved, (play) => ('bars' in play ? play : { ...play, bars: barsReached(play) }))

export const songLastPlayedUnknown = (saved: unknown): unknown =>
  withSongPlays(saved, (play) => ('last' in play ? play : { ...play, last: LONG_AGO }))

export const songsWithoutPickup = (saved: unknown): unknown =>
  withSongPlays(saved, (play) => ('pickup' in play ? play : { ...play, pickup: false }))

type Rename = (key: string) => string

const PER_STEP = ['learned', 'read'] as const
const PER_PIECE = ['practised', 'songs'] as const
const PER_PIECE_PART = ['lessons', 'holds'] as const

function renamePiecePart(key: string): string {
  const colon = key.indexOf(':')
  return colon === -1 ? key : `${renameSong(key.slice(0, colon))}${key.slice(colon)}`
}

function renameRunKey(key: string): string {
  const [kind, run, ...rest] = key.split(':')
  return kind === 'play' && run !== undefined ? [kind, renameSong(run), ...rest].join(':') : key
}

const renamedKeys = (record: Record<string, unknown>, rename: Rename): Record<string, unknown> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [rename(key), value]))

function renamedRun(run: unknown): unknown {
  if (!isRecord(run)) return run
  return {
    ...run,
    ...(typeof run.key === 'string' ? { key: renameRunKey(run.key) } : {}),
    ...(typeof run.href === 'string' ? { href: renameHref(run.href) } : {}),
  }
}

export function personalIdsPerKind(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const renamed: Record<string, unknown> = { ...saved }
  const keysOf = (fields: readonly string[], rename: Rename) => {
    for (const field of fields) {
      const record = saved[field]
      if (isRecord(record)) renamed[field] = renamedKeys(record, rename)
    }
  }
  keysOf(PER_STEP, renameStepId)
  keysOf(PER_PIECE, renameSong)
  keysOf(PER_PIECE_PART, renamePiecePart)
  keysOf(['trainers'], renameRunKey)
  if (Array.isArray(saved.history)) renamed.history = saved.history.map(renamedRun)
  return renamed
}

const cleanTempoOf = (run: Record<string, unknown>): number =>
  run.kind === 'played' &&
  run.accuracy === 100 &&
  !(Array.isArray(run.unplayed) && run.unplayed.length > 0) &&
  Array.isArray(run.steps) &&
  run.steps.every((step) => step === 'clean') &&
  typeof run.tempo === 'number'
    ? run.tempo
    : 0

export function fastestCleanFromHistory(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.trainers)) return saved
  const history = Array.isArray(saved.history) ? saved.history.filter(isRecord) : []
  return {
    ...saved,
    trainers: Object.fromEntries(
      Object.entries(saved.trainers).map(([key, record]) => [
        key,
        isRecord(record)
          ? {
              ...record,
              fastestClean: Math.max(
                0,
                ...history.filter((run) => run.key === key).map(cleanTempoOf),
              ),
            }
          : record,
      ]),
    ),
  }
}

const keyOfAddress = (href: string): string => {
  const [address = ''] = href.split('#')
  const [pathname = '', search = ''] = address.split('?')
  return playedKey(pathname, search)
}

const MOST_KEPT = ['best', 'bestStreak', 'fastestClean'] as const

function recordsJoined(latest: unknown, older: unknown): unknown {
  if (!isRecord(latest) || !isRecord(older)) return latest
  const numberIn = (record: Record<string, unknown>, field: string) =>
    typeof record[field] === 'number' ? record[field] : 0
  return {
    ...latest,
    runs: numberIn(latest, 'runs') + numberIn(older, 'runs'),
    ...Object.fromEntries(
      MOST_KEPT.map((field) => [field, Math.max(numberIn(latest, field), numberIn(older, field))]),
    ),
  }
}

export function runsKeptByMusic(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.trainers) || !Array.isArray(saved.history)) return saved
  const moved = new Map<string, string>()
  const history = saved.history.map((run: unknown) => {
    if (!isRecord(run) || run.kind !== 'played') return run
    if (typeof run.key !== 'string' || typeof run.href !== 'string') return run
    const key = keyOfAddress(run.href)
    if (!moved.has(run.key)) moved.set(run.key, key)
    return { ...run, key }
  })
  const trainers: Record<string, unknown> = {}
  const latestFirst = [...new Set([...moved.keys(), ...Object.keys(saved.trainers)])]
  for (const was of latestFirst) {
    const record = saved.trainers[was]
    if (record === undefined) continue
    const key = moved.get(was) ?? was
    trainers[key] = key in trainers ? recordsJoined(trainers[key], record) : record
  }
  return { ...saved, history, trainers }
}

export const PROGRESS_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: unchangedSave,
  4: unchangedSave,
  5: temposKeptPerKey,
  6: unchangedSave,
  7: unchangedSave,
  8: songBarsAsReached,
  9: unchangedSave,
  10: songLastPlayedUnknown,
  11: unchangedSave,
  12: songsWithoutPickup,
  13: personalIdsPerKind,
  14: unchangedSave,
  15: unchangedSave,
  16: fastestCleanFromHistory,
  17: unchangedSave,
  18: runsKeptByMusic,
} as const
