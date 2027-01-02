import { isRecord, isText, isCount, listOf, recordOf } from '@/shared/lib'
import { barsOf, linesOf, textOfBars } from './bar-prints'
import {
  FLOW_FIELDS,
  type FieldChanges,
  type FlowCast,
  type FlowChanges,
  type FlowId,
  type Hand,
  type HandsChanges,
  type MusicChanges,
  type StaffChanges,
  type StavesChanges,
  type TextChanges,
} from './types'

export type Body = Readonly<Record<string, unknown>>

const HANDS: readonly Hand[] = ['rh', 'lh']

export const SONG_FIELDS = [
  'title',
  'leadSheet',
  'pianoAt',
  'lyricsOn',
  'players',
  'groups',
  'layouts',
  'styles',
  'playback',
] as const

const BARRED_FIELDS = ['lines', 'staves', 'hands', 'ossia'] as const
export const WHOLE_FLOW_FIELDS: readonly string[] = FLOW_FIELDS.filter(
  (field) => !BARRED_FIELDS.some((barred) => barred === field),
)
export const STAFF_FIELDS = ['name', 'clef', 'transposition', 'extra', 'spans'] as const

const canonical = (value: unknown): string =>
  Array.isArray(value)
    ? `[${value.map(canonical).join(',')}]`
    : isRecord(value)
      ? `{${Object.keys(value)
          .filter((key) => value[key] !== undefined)
          .sort()
          .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`)
          .join(',')}}`
      : JSON.stringify(value)

const same = (a: unknown, b: unknown): boolean => canonical(a) === canonical(b)

const isEmpty = (value: object): boolean => Object.keys(value).length === 0

function fieldsBetween(
  was: Body,
  now: Body,
  fields: readonly string[],
  every: boolean,
): FieldChanges {
  const set: Record<string, unknown> = {}
  const cleared: string[] = []
  for (const field of fields) {
    const before = was[field]
    const after = now[field]
    if (after === undefined) {
      if (every || before !== undefined) cleared.push(field)
    } else if (every || !same(before, after)) set[field] = after
  }
  return {
    ...(isEmpty(set) ? {} : { set }),
    ...(cleared.length === 0 ? {} : { cleared }),
  }
}

export function fieldsWith(
  was: Body,
  fields: readonly string[],
  changes: FieldChanges | undefined,
): Record<string, unknown> {
  const kept: Record<string, unknown> = {}
  for (const field of fields) {
    const value =
      changes?.set?.[field] ?? (changes?.cleared?.includes(field) ? undefined : was[field])
    if (value !== undefined) kept[field] = value
  }
  return kept
}

function textBetween(
  was: readonly string[],
  now: readonly string[],
  every: boolean,
): TextChanges | undefined {
  const at: Record<number, string> = {}
  now.forEach((text, index) => {
    if (every || was[index] !== text) at[index] = text
  })
  const resized = every || was.length !== now.length
  if (!resized && isEmpty(at)) return undefined
  return { ...(resized ? { length: now.length } : {}), ...(isEmpty(at) ? {} : { at }) }
}

const textWith = (was: readonly string[], changes: TextChanges | undefined): string[] =>
  Array.from(
    { length: changes?.length ?? was.length },
    (_, index) => changes?.at?.[index] ?? was[index] ?? '',
  )

const barsWith = (was: unknown, changes: TextChanges | undefined): string[] =>
  textWith(barsOf(was), changes).map((bar) => bar.trim())

function staffBetween(was: Body, now: Body, every: boolean): StaffChanges | undefined {
  const fields = fieldsBetween(was, now, STAFF_FIELDS, every)
  const notes = textBetween(barsOf(was.notes), barsOf(now.notes), every)
  const changes = { ...fields, ...(notes ? { notes } : {}) }
  return isEmpty(changes) ? undefined : changes
}

const staffWith = (was: Body, changes: StaffChanges | undefined): Body =>
  changes
    ? {
        ...fieldsWith(was, STAFF_FIELDS, changes),
        notes: textOfBars(barsWith(was.notes, changes.notes)),
      }
    : was

function stavesBetween(
  was: readonly unknown[],
  now: readonly unknown[],
  every: boolean,
): StavesChanges | undefined {
  const at: Record<number, StaffChanges> = {}
  now.forEach((staff, index) => {
    const changes = staffBetween(recordOf(was[index]), recordOf(staff), every)
    if (changes) at[index] = changes
  })
  const resized = every || was.length !== now.length
  if (!resized && isEmpty(at)) return undefined
  return { ...(resized ? { length: now.length } : {}), ...(isEmpty(at) ? {} : { at }) }
}

const stavesWith = (was: readonly unknown[], changes: StavesChanges | undefined): Body[] =>
  Array.from({ length: changes?.length ?? was.length }, (_, index) =>
    staffWith(recordOf(was[index]), changes?.at?.[index]),
  )

function handsBetween(was: Body, now: Body, every: boolean): HandsChanges | undefined {
  const cleared = HANDS.filter(
    (hand) => typeof now[hand] !== 'string' && (every || typeof was[hand] === 'string'),
  )
  const texts: Partial<Record<Hand, TextChanges>> = {}
  for (const hand of HANDS) {
    const text = now[hand]
    const changes =
      typeof text === 'string' ? textBetween(barsOf(was[hand]), barsOf(text), every) : undefined
    if (changes) texts[hand] = changes
  }
  const changes = { ...(cleared.length === 0 ? {} : { cleared }), ...texts }
  return isEmpty(changes) ? undefined : changes
}

function handsWith(was: Body, changes: HandsChanges | undefined): Body {
  if (!changes) return was
  const hands: Record<string, string> = {}
  for (const hand of HANDS) {
    const held = typeof was[hand] === 'string' || changes[hand] !== undefined
    if (held && !changes.cleared?.includes(hand))
      hands[hand] = textOfBars(barsWith(was[hand], changes[hand]))
  }
  return hands
}

function flowBetween(was: Body, now: Body, every: boolean): FlowChanges | undefined {
  const whole = fieldsBetween(was, now, WHOLE_FLOW_FIELDS, every)
  const absent = BARRED_FIELDS.filter(
    (field) => now[field] === undefined && (every || was[field] !== undefined),
  )
  const cleared = [...(whole.cleared ?? []), ...absent]
  const lines =
    now.lines === undefined ? undefined : textBetween(linesOf(was.lines), linesOf(now.lines), every)
  const staves =
    now.staves === undefined
      ? undefined
      : stavesBetween(listOf(was.staves), listOf(now.staves), every)
  const hands =
    now.hands === undefined
      ? undefined
      : handsBetween(recordOf(was.hands), recordOf(now.hands), every)
  const ossia =
    now.ossia === undefined
      ? undefined
      : handsBetween(recordOf(was.ossia), recordOf(now.ossia), every)
  const changes = {
    ...(whole.set ? { set: whole.set } : {}),
    ...(cleared.length === 0 ? {} : { cleared }),
    ...(lines ? { lines } : {}),
    ...(staves ? { staves } : {}),
    ...(hands ? { hands } : {}),
    ...(ossia ? { ossia } : {}),
  }
  return isEmpty(changes) ? undefined : changes
}

export function flowWith(was: Body, changes: FlowChanges | undefined): Body {
  if (!changes) return was
  const whole = fieldsWith(was, WHOLE_FLOW_FIELDS, changes)
  const held = (field: (typeof BARRED_FIELDS)[number]): boolean =>
    !changes.cleared?.includes(field) && (was[field] !== undefined || changes[field] !== undefined)
  const barred: Record<string, unknown> = {
    ...(held('lines') ? { lines: textWith(linesOf(was.lines), changes.lines) } : {}),
    ...(held('staves') ? { staves: stavesWith(listOf(was.staves), changes.staves) } : {}),
    ...(held('hands') ? { hands: handsWith(recordOf(was.hands), changes.hands) } : {}),
    ...(held('ossia') ? { ossia: handsWith(recordOf(was.ossia), changes.ossia) } : {}),
  }
  const flow: Record<string, unknown> = {}
  for (const field of FLOW_FIELDS) {
    const value = whole[field] ?? barred[field]
    if (value !== undefined) flow[field] = value
  }
  return flow
}

interface FlowBody {
  readonly cast: FlowCast
  readonly music: Body
}

export function flowsOf(music: Body): readonly FlowBody[] {
  return listOf(music.flows).flatMap((flow): FlowBody[] => {
    if (!isRecord(flow) || typeof flow.id !== 'string') return []
    const { id, title, players } = flow
    const cast: FlowCast = {
      id,
      ...(typeof title === 'string' ? { title } : {}),
      ...(Array.isArray(players)
        ? { players: players.filter((each): each is string => typeof each === 'string') }
        : {}),
    }
    return [{ cast, music: recordOf(flow.music) }]
  })
}

export function changesBetween(source: unknown, music: unknown, every = false): MusicChanges {
  const was = recordOf(source)
  const now = recordOf(music)
  const wasFlows = flowsOf(was)
  const nowFlows = flowsOf(now)
  const casts = nowFlows.map(({ cast }) => cast)
  const moved =
    every ||
    !same(
      casts,
      wasFlows.map(({ cast }) => cast),
    )
  const flows: Record<FlowId, FlowChanges> = {}
  for (const { cast, music: flow } of nowFlows) {
    const base = wasFlows.find((each) => each.cast.id === cast.id)?.music ?? {}
    const changes = flowBetween(base, flow, every)
    if (changes) flows[cast.id] = changes
  }
  return {
    ...fieldsBetween(was, now, SONG_FIELDS, every),
    ...(moved ? { movements: casts } : {}),
    ...(isEmpty(flows) ? {} : { flows }),
  }
}

export const isWholeFlow = (changes: FlowChanges | undefined): boolean =>
  changes?.set?.key !== undefined && changes.lines?.length !== undefined

export function changesApplied(source: unknown, changes: MusicChanges): Record<string, unknown> {
  const was = recordOf(source)
  const wasFlows = flowsOf(was)
  const casts =
    changes.movements?.filter(
      ({ id }) => wasFlows.some(({ cast }) => cast.id === id) || isWholeFlow(changes.flows?.[id]),
    ) ?? wasFlows.map(({ cast }) => cast)
  return {
    ...fieldsWith(was, SONG_FIELDS, changes),
    flows: casts.map((cast) => ({
      ...cast,
      music: flowWith(
        wasFlows.find((each) => each.cast.id === cast.id)?.music ?? {},
        changes.flows?.[cast.id],
      ),
    })),
  }
}

export const wholeChanges = (music: unknown): MusicChanges => changesBetween({}, music, true)

export function checkedChanges(source: unknown, music: unknown): MusicChanges {
  const changes = changesBetween(source, music)
  const whole = wholeChanges(music)
  return same(changesApplied(source, changes), changesApplied({}, whole)) ? changes : whole
}

const BAR_KEY = /^\d+$/

function fieldsOf(value: Body): FieldChanges | null {
  const { set, cleared } = value
  if (set !== undefined && !isRecord(set)) return null
  if (cleared !== undefined && !(Array.isArray(cleared) && cleared.every(isText))) return null
  return { ...(set ? { set } : {}), ...(cleared ? { cleared } : {}) }
}

function textOf(value: unknown): TextChanges | null | undefined {
  if (value === undefined) return undefined
  if (!isRecord(value)) return null
  const { length, at } = value
  if (length !== undefined && !isCount(length)) return null
  if (at !== undefined && !isRecord(at)) return null
  const read: Record<number, string> = {}
  for (const [bar, text] of Object.entries(at ?? {})) {
    if (!BAR_KEY.test(bar) || !isText(text)) return null
    read[Number(bar)] = text
  }
  return { ...(length === undefined ? {} : { length }), ...(at === undefined ? {} : { at: read }) }
}

function handsOf(value: unknown): HandsChanges | null | undefined {
  if (value === undefined) return undefined
  if (!isRecord(value)) return null
  const { cleared } = value
  const hands = cleared === undefined ? [] : listOf(cleared)
  const known = hands.filter((hand): hand is Hand => hand === 'rh' || hand === 'lh')
  if (known.length !== hands.length || (cleared !== undefined && !Array.isArray(cleared)))
    return null
  const rh = textOf(value.rh)
  const lh = textOf(value.lh)
  if (rh === null || lh === null) return null
  return {
    ...(cleared === undefined ? {} : { cleared: known }),
    ...(rh ? { rh } : {}),
    ...(lh ? { lh } : {}),
  }
}

function stavesOf(value: unknown): StavesChanges | null | undefined {
  if (value === undefined) return undefined
  if (!isRecord(value)) return null
  const { length, at } = value
  if (length !== undefined && !isCount(length)) return null
  if (at !== undefined && !isRecord(at)) return null
  const read: Record<number, StaffChanges> = {}
  for (const [index, staff] of Object.entries(at ?? {})) {
    if (!BAR_KEY.test(index) || !isRecord(staff)) return null
    const fields = fieldsOf(staff)
    const notes = textOf(staff.notes)
    if (!fields || notes === null) return null
    read[Number(index)] = { ...fields, ...(notes ? { notes } : {}) }
  }
  return { ...(length === undefined ? {} : { length }), ...(at === undefined ? {} : { at: read }) }
}

function flowChangesOf(value: unknown): FlowChanges | null {
  if (!isRecord(value)) return null
  const fields = fieldsOf(value)
  const lines = textOf(value.lines)
  const staves = stavesOf(value.staves)
  const hands = handsOf(value.hands)
  const ossia = handsOf(value.ossia)
  if (!fields || lines === null || staves === null || hands === null || ossia === null) return null
  return {
    ...fields,
    ...(lines ? { lines } : {}),
    ...(staves ? { staves } : {}),
    ...(hands ? { hands } : {}),
    ...(ossia ? { ossia } : {}),
  }
}

function movementsOf(value: unknown): readonly FlowCast[] | null | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) return null
  const casts = flowsOf({ flows: value.map((cast: unknown) => ({ ...recordOf(cast), music: {} })) })
  return casts.length === value.length ? casts.map(({ cast }) => cast) : null
}

export function changesOf(value: unknown): MusicChanges | null {
  if (!isRecord(value)) return null
  const fields = fieldsOf(value)
  const movements = movementsOf(value.movements)
  const { flows } = value
  if (!fields || movements === null || (flows !== undefined && !isRecord(flows))) return null
  const read: Record<FlowId, FlowChanges> = {}
  for (const [id, flow] of Object.entries(flows ?? {})) {
    const changes = flowChangesOf(flow)
    if (!changes) return null
    read[id] = changes
  }
  return {
    ...fields,
    ...(movements ? { movements } : {}),
    ...(flows === undefined ? {} : { flows: read }),
  }
}

interface Chained {
  readonly id: string
  readonly from?: string
  readonly changes: MusicChanges
}

export function versionBodies(
  source: unknown,
  versions: readonly Chained[],
): ReadonlyMap<string, Record<string, unknown> | null> {
  const bodies = new Map<string, Record<string, unknown> | null>()
  const bodyOfVersion = (
    version: Chained,
    seen: ReadonlySet<string>,
  ): Record<string, unknown> | null => {
    const known = bodies.get(version.id)
    if (known !== undefined) return known
    if (seen.has(version.id)) return null
    const from =
      version.from === undefined ? undefined : versions.find((each) => each.id === version.from)
    const base =
      version.from === undefined
        ? source
        : from
          ? bodyOfVersion(from, new Set([...seen, version.id]))
          : null
    const body = base === null ? null : changesApplied(base, version.changes)
    bodies.set(version.id, body)
    return body
  }
  for (const version of versions) bodyOfVersion(version, new Set())
  return bodies
}
