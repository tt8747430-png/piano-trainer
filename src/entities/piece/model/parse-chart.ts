import { isMethodCode, type MethodCode } from '@/entities/pattern/@x/piece'
import type { Chart, ChartBar, ChartChord, WrittenHands } from '@/shared/lib/arrangement'
import {
  endingOfNumbers,
  beatsPerBar,
  beatsToTicks,
  ChordSymbolError,
  MULTI_REST,
  BAR_NUMBERS,
  parseChordSymbol,
  parseKey,
  TICKS_PER_BEAT,
  type BarMarks,
  type Chord,
  type ChordLook,
  type Jump,
  type Key,
  type Meter,
  type Syllable,
} from '@/shared/lib/music'
import { MAX_BEATS, readBeats, ticksIn } from './beats'
import { ContentError, type ContentPosition } from './content-error'
import { HAND_IDS, parseHandClefs, parseHands, type HandBar, type ReadHands } from './parse-hands'
import { parseStaffClefs } from './parse-staff'
import { pieceKey, type ChartPiece } from './types'

type Fail = (problem: string) => never

export const JUMP_TOKENS: Readonly<Record<Jump, string>> = {
  dc: 'DC',
  'dc-fine': 'DC.Fine',
  'dc-coda': 'DC.Coda',
  ds: 'DS',
  'ds-fine': 'DS.Fine',
  'ds-coda': 'DS.Coda',
}

const END_TOKENS: Readonly<Record<string, BarMarks>> = {
  ':|': { barline: 'repeat' },
  '||': { barline: 'double' },
  '|.': { barline: 'final' },
  Dashed: { barline: 'dashed' },
  Dotted: { barline: 'dotted' },
  Heavy: { barline: 'heavy' },
  ...Object.fromEntries(Object.entries(JUMP_TOKENS).map(([jump, token]) => [token, { jump }])),
  Fine: { fine: true },
  ToCoda: { toCoda: true },
  Ferm: { barFermata: true },
}
function repeatTimes(token: string): BarMarks | undefined {
  const times = /^:\|x([3-9])$/.exec(token)?.[1]
  return times ? { barline: 'repeat', times: Number(times) } : undefined
}

function endingRun(token: string): BarMarks | undefined {
  const run = /^\[(\d)-(\d)$/.exec(token)
  const read = run ? endingOfNumbers(`${run[1]}-${run[2]}`) : null
  return read?.endingTo === undefined ? undefined : read
}

const START_TOKENS: Readonly<Record<string, BarMarks>> = {
  '|:': { repeatStart: true },
  '[1': { ending: 1 },
  '[2': { ending: 2 },
  '[3': { ending: 3 },
  '[4': { ending: 4 },
  Segno: { segno: true },
  Reh: { rehearsalMark: true },
  Coda: { coda: true },
  Page: { pageBreak: true },
  Mvt: { movement: true },
  Uncounted: { uncounted: true },
  '%': { barRepeat: 1 },
  '%%': { barRepeat: 2 },
  '%%%%': { barRepeat: 4 },
}

function numberFrom(token: string): BarMarks | undefined {
  const number = Number(/^No(\d+)$/.exec(token)?.[1])
  return number >= BAR_NUMBERS.from && number <= BAR_NUMBERS.to ? { numberFrom: number } : undefined
}

function multiRest(token: string): BarMarks | undefined {
  const count = Number(/^Rest(\d+)$/.exec(token)?.[1])
  return count >= MULTI_REST.from && count <= MULTI_REST.to ? { multiRest: count } : undefined
}

export const MOST_BARS_IN_AN_ODD_BAR = 4

export const NO_CHORD = '_'
export const HIDDEN_CHORD = '_'

interface WrittenChord {
  readonly chord: Chord | null
  readonly beats: number | null
  readonly method: MethodCode | undefined
  readonly look?: ChordLook
}

function lookOf(symbol: string): { readonly name: string; readonly look?: ChordLook } {
  if (symbol.length > HIDDEN_CHORD.length && symbol.startsWith(HIDDEN_CHORD))
    return { name: symbol.slice(HIDDEN_CHORD.length), look: 'hidden' }
  if (symbol.startsWith('(') && symbol.endsWith(')'))
    return { name: symbol.slice(1, -1), look: 'bracketed' }
  return { name: symbol }
}

function readChord(text: string, fail: Fail): WrittenChord {
  const [head = '', method, ...afterMethod] = text.split(':')
  const [symbol = '', beatsText, ...afterBeats] = head.split('@')
  if (afterMethod.length > 0 || afterBeats.length > 0) fail(`cannot read the chord "${text}"`)
  if (method !== undefined && !isMethodCode(method)) fail(`unknown method code "${method}"`)
  const read = beatsText === undefined ? null : readBeats(beatsText)
  if (beatsText !== undefined && read === null)
    fail(`"${beatsText}" is not a number of beats above 0 and at most ${MAX_BEATS}`)
  const ticks = read === null ? null : ticksIn(read)
  if (read !== null && ticks === null) fail(`"${beatsText}" beats fall between ticks`)
  const beats = ticks === null ? null : ticks / TICKS_PER_BEAT
  if (symbol === NO_CHORD) return { chord: null, beats, method }
  const { name, look } = lookOf(symbol)
  try {
    return { chord: parseChordSymbol(name), beats, method, ...(look ? { look } : {}) }
  } catch (error) {
    if (error instanceof ChordSymbolError) fail(`unknown chord symbol "${symbol}"`)
    throw error
  }
}

function emptyBar(written: readonly WrittenChord[], meterBeats: number, fail: Fail): ChartBar {
  const [only] = written
  if (written.length > 1 || only?.method !== undefined)
    fail(`"${NO_CHORD}" is a bar of no chord, written alone`)
  return { chords: [], beats: only?.beats ?? meterBeats }
}

function chordBar(written: readonly WrittenChord[], meterBeats: number, fail: Fail): ChartBar {
  const given = written.reduce((sum, chord) => sum + (chord.beats ?? 0), 0)
  const sharing = written.filter((chord) => chord.beats === null).length
  const left = meterBeats - given
  if (sharing > 0 && left <= 0) fail(`chords with @beats leave no beats for the others`)
  const share = sharing > 0 ? left / sharing : 0
  if (sharing > 0 && ticksIn(share) === null) {
    fail(`${sharing} chords cannot share ${left} beats in whole ticks`)
  }
  const barMethod = written.find((chord) => chord.method)?.method
  const chords = written.flatMap(({ chord, beats, method = barMethod, look }): ChartChord[] =>
    chord
      ? [
          {
            ...chord,
            beats: beats ?? share,
            ...(method ? { method } : {}),
            ...(look ? { look } : {}),
          },
        ]
      : [],
  )
  const ticks = chords.reduce((sum, chord) => sum + beatsToTicks(chord.beats), 0)
  return { chords, beats: ticks / TICKS_PER_BEAT }
}

function readBar(text: string, meterBeats: number, fail: Fail): ChartBar {
  const written = text.split('-').map((part) => readChord(part, fail))
  const bar = written.some(({ chord }) => chord === null)
    ? emptyBar(written, meterBeats, fail)
    : chordBar(written, meterBeats, fail)
  if (beatsToTicks(bar.beats) > MOST_BARS_IN_AN_ODD_BAR * beatsToTicks(meterBeats))
    fail(`a bar longer than four bars of its meter`)
  return bar
}

function barHands(read: ReadHands, index: number): WrittenHands | undefined {
  const hands: { rh?: WrittenHands['rh']; lh?: WrittenHands['lh'] } = {}
  for (const hand of HAND_IDS) {
    const notes = read[hand]?.[index]
    if (notes) hands[hand] = notes
  }
  return hands.rh || hands.lh ? hands : undefined
}

function sectionKey(piece: ChartPiece, text: string, s: number): Key {
  const key = parseKey(text)
  if (!key) throw new ContentError(piece.id, { section: s + 1 }, `"${text}" names no key`)
  return key
}

const sectionMeter = (piece: ChartPiece, meter: Meter | undefined): Meter => meter ?? piece.meter

const sungWords = (text: string | undefined): Syllable | undefined => {
  if (!text) return undefined
  const hyphen = text.length > 1 && text.endsWith('-')
  return { text: hyphen ? text.slice(0, -1) : text, hyphen, held: 0 }
}

function withWords(bars: readonly ChartBar[], words: readonly string[] | undefined): ChartBar[] {
  if (!words) return [...bars]
  let at = 0
  return bars.map((bar) => ({
    ...bar,
    chords: bar.chords.map((chord) => {
      const sung = sungWords(words[at++])
      return sung ? { ...chord, words: sung } : chord
    }),
  }))
}

export function parseChart(piece: ChartPiece): Chart {
  const failAt =
    (position: ContentPosition): Fail =>
    (problem) => {
      throw new ContentError(piece.id, position, problem)
    }
  const places: HandBar[] = []
  const meters = piece.sections.map((section) => sectionMeter(piece, section.meter))
  const sections = piece.sections.map((section, s) => ({
    key: section.key === undefined ? null : sectionKey(piece, section.key, s),
    meter: meters[s] === piece.meter ? undefined : meters[s],
    lines: section.lines.map((line, l) => {
      const fail: Fail = failAt({ section: s + 1, line: l + 1 })
      const tokens = line.split(/\s+/).filter(Boolean)
      const bars: ChartBar[] = []
      let before: BarMarks = {}
      for (const token of tokens) {
        const end = END_TOKENS[token] ?? repeatTimes(token)
        if (end) {
          const last = bars.at(-1)
          if (!last || Object.keys(before).length > 0) fail(`a barline before any bar: "${token}"`)
          if (Object.keys(end).some((mark) => mark in last))
            fail(`two of a kind after one bar: "${token}"`)
          bars[bars.length - 1] = { ...last, ...end }
          continue
        }
        const start =
          START_TOKENS[token] ?? endingRun(token) ?? multiRest(token) ?? numberFrom(token)
        if (start) {
          if (Object.keys(start).some((mark) => mark in before))
            fail(`two of a kind before one bar: "${token}"`)
          before = { ...before, ...start }
          continue
        }
        const position = { section: s + 1, line: l + 1, bar: bars.length + 1 }
        const meterBeats = beatsPerBar(meters[s] ?? piece.meter)
        const read = readBar(token, meterBeats, failAt(position))
        places.push({ ticks: beatsToTicks(read.beats), position })
        bars.push({ ...before, ...read })
        before = {}
      }
      if (Object.keys(before).length > 0) fail('a repeat or ending with no bar after it')
      if (bars.length === 0) fail('empty line')
      return withWords(bars, section.words?.[l])
    }),
  }))
  const hands = parseHands(piece, places)
  const ossia = piece.ossia ? parseHands({ ...piece, hands: piece.ossia }, places) : {}
  const handClefs = parseHandClefs(piece, places)
  const staffClefs = parseStaffClefs(piece, places)
  const clefs = places.map((_, i) => {
    const both = { ...handClefs[i], ...staffClefs[i] }
    return Object.keys(both).length > 0 ? both : undefined
  })
  let index = 0
  return {
    key: pieceKey(piece),
    meter: piece.meter,
    ...(piece.timeSymbol ? { timeSymbol: true } : {}),
    ...(piece.tempoUnit ? { tempoUnit: piece.tempoUnit } : {}),
    ...(piece.tempoText ? { tempoText: piece.tempoText } : {}),
    ...(piece.tempoTo ? { tempoTo: piece.tempoTo } : {}),
    sections: sections.map((section) => ({
      ...(section.key ? { key: section.key } : {}),
      ...(section.meter ? { meter: section.meter } : {}),
      lines: section.lines.map((line) =>
        line.map((bar) => {
          const clef = clefs[index]
          const over = barHands(ossia, index)
          const written = barHands(hands, index++)
          return {
            ...bar,
            ...(written ? { hands: written } : {}),
            ...(over ? { ossia: over } : {}),
            ...(clef ? { clefs: clef } : {}),
          }
        }),
      ),
    })),
  }
}
