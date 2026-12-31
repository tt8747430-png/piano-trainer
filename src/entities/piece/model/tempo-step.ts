import { isRecord } from '@/shared/lib'
import {
  beatsPerBar,
  beatsToTicks,
  beatUnit,
  isMeter,
  isTempoUnit,
  TEMPO_WORDS,
  tempoMark,
  type Meter,
  type TempoChange,
  type Tick,
} from '@piano/music'
import { readBeats, ticksIn } from './beats'
import {
  changeTokens,
  readChangeMark,
  TEMPO_MARK,
  withChangeMark,
  type ChangeMarks,
} from './change-marks'
import { isKeyText } from './key-text'
import { endingOfToken, multiRest, NO_CHORD, numberFrom, START_TOKENS } from './bar-tokens'
import { CLEF_TOKEN, NOTE_TOKEN, splitVoice } from './parse-hands'
import { isSectionToken, lineTokens } from './section-mark'
import { WRITTEN_PAGE_BREAK, writtenBarToken } from './frame-breaks-step'

type Body = Record<string, unknown>

interface Said {
  readonly tempo?: number
  readonly word?: string
  readonly approx?: true
  readonly wordOnly?: true
}

interface Marked extends Said {
  readonly tick: Tick
}

const TEMPO = /^tempo:(\d+)$/
const WORD = /^tw:(.+)$/

function saidOf(words: readonly string[]): { readonly said: Said; readonly kept: string[] } {
  const said: { -readonly [K in keyof Said]: Said[K] } = {}
  const kept = words.filter((word) => {
    const tempo = TEMPO.exec(word)?.[1]
    const named = WORD.exec(word)?.[1]
    if (tempo !== undefined) said.tempo = Number(tempo)
    else if (named !== undefined) said.word = named
    else if (word === 'tapprox') said.approx = true
    else if (word === 'tword') said.wordOnly = true
    else return true
    return false
  })
  return { said, kept }
}

interface Moved {
  readonly text: string
  readonly marked: readonly Marked[]
}

function movedToken(written: string, tick: (start: Tick) => Tick, out: Marked[]): string | null {
  const { voice, token } = splitVoice(written)
  const found = NOTE_TOKEN.exec(token)
  const [, pitches = '', beatsText = '', atText, marksText] = found ?? []
  if (!found || marksText === undefined) return null
  const { said, kept } = saidOf(marksText.split(','))
  if (Object.keys(said).length === 0) return null
  const at = atText === undefined ? null : readBeats(atText, Infinity)
  const start = at === null || at < 1 ? null : ticksIn(at - 1)
  out.push({ ...said, tick: tick(start ?? -1) })
  const marks = kept.length > 0 ? `[${kept.join(',')}]` : ''
  const placed = atText === undefined ? '' : `@${atText}`
  return `${voice === undefined ? '' : `v${voice}:`}${pitches}/${beatsText}${placed}${marks}`
}

function lengthOf(written: string): { readonly start: Tick | null; readonly ticks: Tick } | null {
  const { voice, token } = splitVoice(written)
  const [, , beatsText = '', atText] = NOTE_TOKEN.exec(token) ?? []
  const beats = readBeats(beatsText, Infinity)
  const ticks = beats === null ? null : ticksIn(beats)
  const at = atText === undefined ? null : readBeats(atText, Infinity)
  const start = at === null || at < 1 ? null : ticksIn(at - 1)
  if (ticks === null) return null
  return { start, ticks: voice === undefined ? ticks : 0 }
}

function staffMoved(text: string): Moved {
  const marked: Marked[] = []
  let running = 0
  const tokens = text.split(/(\s+)/).map((token) => {
    if (token.trim() === '' || token === '|' || token.startsWith(CLEF_TOKEN)) return token
    const length = lengthOf(token)
    const here = length?.start ?? running
    const moved = movedToken(token, () => here, marked)
    if (length && length.ticks > 0) running = here + length.ticks
    return moved ?? token
  })
  return { text: tokens.join(''), marked }
}

function handMoved(text: string, starts: readonly Tick[]): Moved {
  const marked: Marked[] = []
  const bars = text.split('|').map((bar, b) => {
    let running = 0
    return bar
      .split(/(\s+)/)
      .map((token) => {
        if (token.trim() === '' || token.startsWith(CLEF_TOKEN)) return token
        const length = lengthOf(token)
        const here = length?.start ?? running
        const moved = movedToken(token, () => (starts[b] ?? 0) + here, marked)
        if (length && length.ticks > 0) running = here + length.ticks
        return moved ?? token
      })
      .join('')
  })
  return { text: bars.join('|'), marked }
}

const isText = (value: unknown): value is string => typeof value === 'string'

const atOf = (change: TempoChange): Tick => change.at ?? 0

function withTempos(marks: ChangeMarks, added: readonly TempoChange[]): ChangeMarks {
  const written = marks.tempoChanges ?? []
  const fresh = added.filter((change) => !written.some((each) => atOf(each) === atOf(change)))
  return { ...marks, tempoChanges: [...written, ...fresh].toSorted((a, b) => atOf(a) - atOf(b)) }
}

const opensBar = (token: string): boolean =>
  token in START_TOKENS ||
  token === WRITTEN_PAGE_BREAK ||
  endingOfToken(token) !== undefined ||
  multiRest(token) !== undefined ||
  numberFrom(token) !== undefined

function linesWith(
  lines: readonly string[],
  changes: ReadonlyMap<number, readonly TempoChange[]>,
): string[] {
  let bar = 0
  return lines.map((line) => {
    const out: string[] = []
    let slot: number | null = null
    let written: string[] = []
    let marks: ChangeMarks = {}
    for (const token of lineTokens(line)) {
      const change = readChangeMark(token)
      if (change) {
        slot ??= out.length
        written.push(token)
        marks = withChangeMark(marks, change) ?? marks
        continue
      }
      if (opensBar(token)) slot ??= out.length
      else if (!isSectionToken(token) && !writtenBarToken(token)) slot = null
      if (writtenBarToken(token)) {
        const added = changes.get(bar)
        out.splice(
          slot ?? out.length,
          0,
          ...(added ? changeTokens(withTempos(marks, added)) : written),
        )
        bar += 1
        slot = null
        written = []
        marks = {}
      }
      out.push(token)
    }
    out.push(...written)
    return out.join(' ')
  })
}

function handsMoved(
  hands: Record<string, unknown>,
  starts: readonly Tick[],
  marked: Marked[],
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(hands).map(([hand, text]) => {
      if (!isText(text)) return [hand, text]
      const moved = handMoved(text, starts)
      marked.push(...moved.marked)
      return [hand, moved.text]
    }),
  )
}

export function tempoOntoBars(body: Body): Body {
  const { lines, staves, hands, ossia, versions, key, meter, tempoUnit } = body
  const inVersions = Array.isArray(versions)
    ? {
        versions: versions.map((version: unknown) =>
          isRecord(version) && isRecord(version.music)
            ? { ...version, music: tempoOntoBars(version.music) }
            : version,
        ),
      }
    : {}
  if (!/tempo:|tw:|tapprox|tword/.test(JSON.stringify([staves, hands, ossia])))
    return { ...body, ...inVersions }
  if (!Array.isArray(lines) || !lines.every(isText) || !isKeyText(key) || !isMeter(meter))
    return { ...body, ...inVersions }
  const bars = writtenBars(lines, meter)
  const starts = bars.map((bar) => bar.start)
  const marked: Marked[] = []
  const movedStaves = Array.isArray(staves)
    ? staves.map((staff: unknown) => {
        if (!isRecord(staff) || !isText(staff.notes)) return staff
        const moved = staffMoved(staff.notes)
        marked.push(...moved.marked)
        return { ...staff, notes: moved.text }
      })
    : staves
  const movedHands = isRecord(hands) ? handsMoved(hands, starts, marked) : hands
  const keptOssia = isRecord(ossia) ? handsMoved(ossia, starts, []) : ossia
  const changes = new Map<number, TempoChange[]>()
  for (const each of [...marked].sort((a, b) => a.tick - b.tick)) {
    const bar = starts.findLastIndex((start) => start <= each.tick)
    const force = bars[bar]
    const into = each.tick - (starts[bar] ?? 0)
    const placed = changes.get(bar) ?? []
    if (each.tempo === undefined || !force || placed.some((change) => atOf(change) === into))
      continue
    const unit = isTempoUnit(tempoUnit) ? tempoUnit : beatUnit(force.meter)
    const mark = Math.round(tempoMark(each.tempo, unit, force.meter))
    const word = TEMPO_WORDS.find((known) => known === each.word)
    if (mark < TEMPO_MARK.from || mark > TEMPO_MARK.to) continue
    changes.set(bar, [
      ...placed,
      {
        tempo: mark,
        ...(into > 0 ? { at: into } : {}),
        ...(unit === beatUnit(force.meter) ? {} : { unit }),
        ...(word ? { word } : {}),
        ...(each.approx ? { approx: true } : {}),
        ...(word && each.wordOnly ? { wordOnly: true } : {}),
      },
    ])
  }
  const [opening] = changes.get(0) ?? []
  const fromStart = opening !== undefined && opening.at === undefined && opening.unit === undefined
  if (fromStart) changes.set(0, (changes.get(0) ?? []).slice(1))
  const wordText = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)
  return {
    ...body,
    ...inVersions,
    ...(fromStart ? { tempo: opening.tempo } : {}),
    ...(fromStart && opening.word && body.tempoText === undefined
      ? { tempoText: wordText(opening.word) }
      : {}),
    lines: linesWith(lines, changes),
    ...(staves === undefined ? {} : { staves: movedStaves }),
    ...(hands === undefined ? {} : { hands: movedHands }),
    ...(ossia === undefined ? {} : { ossia: keptOssia }),
  }
}

interface WrittenBar {
  readonly start: Tick
  readonly ticks: Tick
  readonly meter: Meter
}

function chordBeats(part: string): { readonly symbol: string; readonly beats: number | null } {
  const [head = ''] = part.split(':')
  const [symbol = '', written] = head.split('@')
  return { symbol, beats: written === undefined ? null : readBeats(written) }
}

function barBeats(token: string, meterBeats: number): number {
  const chords = token.split('-').map(chordBeats)
  const given = chords.reduce((sum, chord) => sum + (chord.beats ?? 0), 0)
  const sharing = chords.some((chord) => chord.beats === null && chord.symbol !== NO_CHORD)
  const [only] = chords
  if (chords.length === 1 && only?.symbol === NO_CHORD) return only.beats ?? meterBeats
  return sharing ? meterBeats : given
}

export function writtenBars(lines: readonly string[], meter: Meter): WrittenBar[] {
  const bars: WrittenBar[] = []
  let now = meter
  let start = 0
  for (const token of lines.flatMap(lineTokens)) {
    const change = readChangeMark(token)
    if (change?.meterChange) now = change.meterChange.meter
    if (!writtenBarToken(token)) continue
    const ticks = beatsToTicks(barBeats(token, beatsPerBar(now)))
    bars.push({ start, ticks, meter: now })
    start += ticks
  }
  return bars
}
