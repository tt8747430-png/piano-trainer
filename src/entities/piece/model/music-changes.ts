import { isRecord } from '@/shared/lib'
import {
  FLOW_FIELDS,
  type FieldChanges,
  type FlowCast,
  type FlowChanges,
  type FlowId,
  type FlowPrints,
  type Hand,
  type HandPrints,
  type HandsChanges,
  type MusicChanges,
  type MusicPrints,
  type BarPrints,
  type StaffChanges,
  type StavesChanges,
  type TextChanges,
} from './types'

type Body = Readonly<Record<string, unknown>>

const HANDS: readonly Hand[] = ['rh', 'lh']
const BAR = '|'

const SONG_FIELDS = [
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
const WHOLE_FLOW_FIELDS: readonly string[] = FLOW_FIELDS.filter(
  (field) => !BARRED_FIELDS.some((barred) => barred === field),
)
const STAFF_FIELDS = ['name', 'clef', 'transposition', 'extra', 'spans'] as const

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

const bodyOf = (value: unknown): Body => (isRecord(value) ? value : {})
const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : [])
const barsOf = (text: unknown): readonly string[] =>
  typeof text === 'string' ? text.split(BAR) : []
const linesOf = (lines: unknown): readonly string[] =>
  listOf(lines).filter((line): line is string => typeof line === 'string')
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

function fieldsWith(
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
        notes: textWith(barsOf(was.notes), changes.notes).join(BAR),
      }
    : was

function stavesBetween(
  was: readonly unknown[],
  now: readonly unknown[],
  every: boolean,
): StavesChanges | undefined {
  const at: Record<number, StaffChanges> = {}
  now.forEach((staff, index) => {
    const changes = staffBetween(bodyOf(was[index]), bodyOf(staff), every)
    if (changes) at[index] = changes
  })
  const resized = every || was.length !== now.length
  if (!resized && isEmpty(at)) return undefined
  return { ...(resized ? { length: now.length } : {}), ...(isEmpty(at) ? {} : { at }) }
}

const stavesWith = (was: readonly unknown[], changes: StavesChanges | undefined): Body[] =>
  Array.from({ length: changes?.length ?? was.length }, (_, index) =>
    staffWith(bodyOf(was[index]), changes?.at?.[index]),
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
      hands[hand] = textWith(barsOf(was[hand]), changes[hand]).join(BAR)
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
    now.hands === undefined ? undefined : handsBetween(bodyOf(was.hands), bodyOf(now.hands), every)
  const ossia =
    now.ossia === undefined ? undefined : handsBetween(bodyOf(was.ossia), bodyOf(now.ossia), every)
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

function flowWith(was: Body, changes: FlowChanges | undefined): Body {
  if (!changes) return was
  const whole = fieldsWith(was, WHOLE_FLOW_FIELDS, changes)
  const held = (field: (typeof BARRED_FIELDS)[number]): boolean =>
    !changes.cleared?.includes(field) && (was[field] !== undefined || changes[field] !== undefined)
  const barred: Record<string, unknown> = {
    ...(held('lines') ? { lines: textWith(linesOf(was.lines), changes.lines) } : {}),
    ...(held('staves') ? { staves: stavesWith(listOf(was.staves), changes.staves) } : {}),
    ...(held('hands') ? { hands: handsWith(bodyOf(was.hands), changes.hands) } : {}),
    ...(held('ossia') ? { ossia: handsWith(bodyOf(was.ossia), changes.ossia) } : {}),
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

function flowsOf(music: Body): readonly FlowBody[] {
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
    return [{ cast, music: bodyOf(flow.music) }]
  })
}

export function changesBetween(source: unknown, music: unknown, every = false): MusicChanges {
  const was = bodyOf(source)
  const now = bodyOf(music)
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

export function changesApplied(source: unknown, changes: MusicChanges): Record<string, unknown> {
  const was = bodyOf(source)
  const wasFlows = flowsOf(was)
  const casts = changes.movements ?? wasFlows.map(({ cast }) => cast)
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

function anchorsOf(before: readonly string[], after: readonly string[]): [number, number][] {
  const cols = after.length + 1
  const longest = new Int32Array((before.length + 1) * cols)
  const at = (i: number, j: number): number => longest[i * cols + j] ?? 0
  for (let i = before.length - 1; i >= 0; i -= 1)
    for (let j = after.length - 1; j >= 0; j -= 1)
      longest[i * cols + j] =
        before[i] === after[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1))
  const anchors: [number, number][] = []
  let i = 0
  let j = 0
  while (i < before.length && j < after.length) {
    if (before[i] === after[j]) {
      anchors.push([i, j])
      i += 1
      j += 1
    } else if (at(i + 1, j) >= at(i, j + 1)) i += 1
    else j += 1
  }
  return anchors
}

export function barsMoved(
  before: readonly string[],
  after: readonly string[],
): (bar: number) => number | undefined {
  const moved = new Map<number, number>()
  let i0 = 0
  let j0 = 0
  const ends: [number, number][] = [...anchorsOf(before, after), [before.length, after.length]]
  for (const [i, j] of ends) {
    for (let k = 0; i0 + k < i && j0 + k < j; k += 1) moved.set(i0 + k, j0 + k)
    if (i < before.length) moved.set(i, j)
    i0 = i + 1
    j0 = j + 1
  }
  const grown = after.length - before.length
  return (bar) => (bar >= before.length ? bar + grown : moved.get(bar))
}

const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193
const PRINT_RADIX = 36

function barPrint(bar: string): string {
  let hash = FNV_OFFSET
  for (let at = 0; at < bar.length; at += 1) hash = Math.imul(hash ^ bar.charCodeAt(at), FNV_PRIME)
  return (hash >>> 0).toString(PRINT_RADIX)
}

const printsOf = (bars: readonly string[]): BarPrints => bars.map(barPrint)

const handPrints = (hands: Body): HandPrints => ({
  rh: printsOf(barsOf(hands.rh)),
  lh: printsOf(barsOf(hands.lh)),
})

export function barPrints(music: unknown): MusicPrints {
  return Object.fromEntries(
    flowsOf(bodyOf(music)).map(({ cast, music: flow }): [FlowId, FlowPrints] => [
      cast.id,
      {
        lines: printsOf(linesOf(flow.lines)),
        staves: listOf(flow.staves).map((staff) => printsOf(barsOf(bodyOf(staff).notes))),
        hands: handPrints(bodyOf(flow.hands)),
        ossia: handPrints(bodyOf(flow.ossia)),
      },
    ]),
  )
}

export const samePrints = (a: MusicPrints, b: MusicPrints): boolean => same(a, b)

const isPrint = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-z]{1,7}$/.test(value)

function printListOf(value: unknown): BarPrints | null {
  return Array.isArray(value) && value.every(isPrint) ? value : null
}

function handPrintsOf(value: unknown): HandPrints | null {
  if (!isRecord(value)) return null
  const rh = printListOf(value.rh)
  const lh = printListOf(value.lh)
  return rh && lh ? { rh, lh } : null
}

function flowPrintsOf(value: unknown): FlowPrints | null {
  if (!isRecord(value)) return null
  const lines = printListOf(value.lines)
  const staves = Array.isArray(value.staves) ? value.staves.map(printListOf) : null
  const hands = handPrintsOf(value.hands)
  const ossia = handPrintsOf(value.ossia)
  if (!lines || !staves || !hands || !ossia) return null
  const kept = staves.filter((staff): staff is BarPrints => staff !== null)
  return kept.length === staves.length ? { lines, staves: kept, hands, ossia } : null
}

export function musicPrintsOf(value: unknown): MusicPrints | null {
  if (!isRecord(value)) return null
  const read: Record<FlowId, FlowPrints> = {}
  for (const [id, flow] of Object.entries(value)) {
    const prints = flowPrintsOf(flow)
    if (!prints) return null
    read[id] = prints
  }
  return read
}

function textMoved(
  changes: TextChanges | undefined,
  before: BarPrints,
  after: BarPrints,
): TextChanges | undefined {
  if (!changes) return undefined
  const move = barsMoved(before, after)
  const at: Record<number, string> = {}
  for (const [bar, text] of Object.entries(changes.at ?? {})) {
    const to = move(Number(bar))
    if (to !== undefined) at[to] = text
  }
  const length =
    changes.length === undefined
      ? undefined
      : Math.max(0, changes.length + after.length - before.length)
  const moved = { ...(length === undefined ? {} : { length }), ...(isEmpty(at) ? {} : { at }) }
  return isEmpty(moved) ? undefined : moved
}

function handsMoved(
  changes: HandsChanges | undefined,
  before: HandPrints,
  after: HandPrints,
): HandsChanges | undefined {
  if (!changes) return undefined
  const rh = textMoved(changes.rh, before.rh, after.rh)
  const lh = textMoved(changes.lh, before.lh, after.lh)
  const moved = {
    ...(changes.cleared ? { cleared: changes.cleared } : {}),
    ...(rh ? { rh } : {}),
    ...(lh ? { lh } : {}),
  }
  return isEmpty(moved) ? undefined : moved
}

type BarMove = (bar: number) => number | undefined

const barBeatMoved = (at: unknown, move: BarMove): unknown => {
  if (!isRecord(at) || typeof at.bar !== 'number') return undefined
  const to = move(at.bar - 1)
  return to === undefined ? undefined : { ...at, bar: to + 1 }
}

function spansMoved(spans: unknown, move: BarMove): unknown {
  if (!Array.isArray(spans)) return spans
  return spans.flatMap((span: unknown) => {
    if (!isRecord(span)) return []
    const from = barBeatMoved(span.from, move)
    const to = barBeatMoved(span.to, move)
    return from && to ? [{ ...span, from, to }] : []
  })
}

function setMoved<T extends FieldChanges>(
  changes: T,
  moves: Readonly<Record<string, (value: unknown) => unknown>>,
): T {
  const { set } = changes
  if (!set) return changes
  const moved = Object.fromEntries(
    Object.entries(set).map(([field, value]) => [field, moves[field]?.(value) ?? value]),
  )
  return { ...changes, set: moved }
}

const handSpansMoved =
  (before: HandPrints, after: HandPrints) =>
  (value: unknown): unknown =>
    isRecord(value)
      ? Object.fromEntries(
          Object.entries(value).map(([hand, spans]) => {
            const which = HANDS.find((each) => each === hand)
            return [hand, which ? spansMoved(spans, barsMoved(before[which], after[which])) : spans]
          }),
        )
      : value

function stavesMoved(
  changes: StavesChanges | undefined,
  before: readonly BarPrints[],
  after: readonly BarPrints[],
): StavesChanges | undefined {
  if (!changes) return undefined
  const staffMoved = barsMoved(
    before.map((bars) => bars.join(' ')),
    after.map((bars) => bars.join(' ')),
  )
  const at: Record<number, StaffChanges> = {}
  for (const [index, staff] of Object.entries(changes.at ?? {})) {
    const place = Number(index)
    const to = staffMoved(place)
    if (to === undefined) continue
    const was = before[place] ?? []
    const now = after[to] ?? []
    const notes = textMoved(staff.notes, was, now)
    const move = barsMoved(was, now)
    const { notes: _notes, ...fields } = setMoved(staff, {
      spans: (spans) => spansMoved(spans, move),
    })
    const kept = { ...fields, ...(notes ? { notes } : {}) }
    if (!isEmpty(kept)) at[to] = kept
  }
  const length =
    changes.length === undefined
      ? undefined
      : Math.max(0, changes.length + after.length - before.length)
  const moved = {
    ...(length === undefined ? {} : { length }),
    ...(isEmpty(at) ? {} : { at }),
  }
  return isEmpty(moved) ? undefined : moved
}

function flowMoved(changes: FlowChanges, before: FlowPrints, after: FlowPrints): FlowChanges {
  const lines = textMoved(changes.lines, before.lines, after.lines)
  const staves = stavesMoved(changes.staves, before.staves, after.staves)
  const hands = handsMoved(changes.hands, before.hands, after.hands)
  const ossia = handsMoved(changes.ossia, before.ossia, after.ossia)
  const {
    lines: _lines,
    staves: _staves,
    hands: _hands,
    ossia: _ossia,
    ...fields
  } = setMoved(changes, {
    handSpans: handSpansMoved(before.hands, after.hands),
    ossiaSpans: handSpansMoved(before.ossia, after.ossia),
  })
  return {
    ...fields,
    ...(lines ? { lines } : {}),
    ...(staves ? { staves } : {}),
    ...(hands ? { hands } : {}),
    ...(ossia ? { ossia } : {}),
  }
}

export function changesRenumbered(
  changes: MusicChanges,
  before: MusicPrints,
  after: MusicPrints,
): MusicChanges {
  if (!changes.flows) return changes
  const flows: Record<FlowId, FlowChanges> = {}
  for (const [id, flow] of Object.entries(changes.flows)) {
    const was = Object.hasOwn(before, id) ? before[id] : undefined
    const now = Object.hasOwn(after, id) ? after[id] : undefined
    flows[id] = was && now ? flowMoved(flow, was, now) : flow
  }
  return { ...changes, flows }
}

const isText = (value: unknown): value is string => typeof value === 'string'
const BAR_KEY = /^\d+$/
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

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
  const casts = flowsOf({ flows: value.map((cast: unknown) => ({ ...bodyOf(cast), music: {} })) })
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
