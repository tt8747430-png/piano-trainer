import {
  hasMinorThird,
  keysOfChords,
  parseKey,
  pitchClassOf,
  readChordSymbol,
  type Chord,
  type Key,
} from '@piano/music'
import { sectionKindNamed } from './chord-sheet'

interface SlotPlace {
  readonly line: number
  readonly column: number
}

export interface PastedSlot {
  readonly written: string
  readonly chord: Chord | null
  readonly words: string
  readonly hyphen: boolean
  readonly at: SlotPlace | null
}

export interface PastedLine {
  readonly slots: readonly PastedSlot[]
  readonly times: number
}

export interface PastedSection {
  readonly name: string | null
  readonly times: number
  readonly lines: readonly PastedLine[]
}

const CHART_DIRECTIVES = ['title', 'artist', 'key', 'capo', 'tuning', 'time', 'tempo'] as const
type Directive = (typeof CHART_DIRECTIVES)[number]
const isDirective = (name: string | undefined): name is Directive =>
  CHART_DIRECTIVES.some((each) => each === name)

export interface PastedChart extends Readonly<Partial<Record<Directive, string>>> {
  readonly sections: readonly PastedSection[]
}

export const DIRECTIVE = new RegExp(`^\\s*(${CHART_DIRECTIVES.join('|')})\\s*:\\s*(.*?)\\s*$`, 'i')
const BRACED = /^\s*\{\s*([a-z_]+)(?:-[\w!]+)?(?:\s*:\s*|\s+|(?=\}))(.*?)\s*\}\s*$/i
const SHORT_NAMES: Readonly<Record<string, string>> = {
  t: 'title',
  c: 'comment',
  ci: 'comment',
  cb: 'comment',
  comment_italic: 'comment',
  comment_box: 'comment',
  highlight: 'comment',
  soc: 'start_of_chorus',
  eoc: 'end_of_chorus',
  sov: 'start_of_verse',
  eov: 'end_of_verse',
  sob: 'start_of_bridge',
  eob: 'end_of_bridge',
  sot: 'start_of_tab',
  eot: 'end_of_tab',
  sog: 'start_of_grid',
  eog: 'end_of_grid',
}
const START = 'start_of_'
const END = 'end_of_'
const CHORUS = 'chorus'
const SUNG_PARTS: readonly string[] = [CHORUS, 'verse', 'bridge']
const LABEL = /^label\s*=\s*(["'])(.*?)\1/i
const REMARK = /^#/
const BRACKETED = /\[([^\]]*)\]/g
const ONLY_BARLINES = /^[\s|/]*$/
export const HEADER = /^\s*\[([^\]]+)\]\s*(?:[xX×]\s*(\d+))?\s*$/
const BARE_HEADER =
  /^\s*([\p{L}\d][\p{L}\d -]*?)\s*:?\s*(?:\(?(?:[xX×]\s*(\d+)|(\d+)\s*[xX×])\)?)?\s*$/u
const OPENS_LINE = /^(\s*([\p{L}\d][\p{L}\d -]*?)\s*:)\s+\S/u
const NUMBERED_WORD = /^([\p{L}-]+)(?:\s*(\d+))?$/u
const NUMBER_FIRST = /^(\d+)(?:-?\p{L}{1,2})?\s+([\p{L}-]+)$/u
const TABLATURE = /^\s*[A-Ga-g]?[#b]?\s*\|(?=.*--)[-\d\s|hpbrsxX/\\~()<>.:=*^v]*$/
export const NO_CHORD = /^\(?N\.?C\.?\)?$/
const TIMES = /^[xX×](\d+)$/
const SUNG_WORD = /^[A-H][ho]$/
const ROOT_WITH_FIGURE = /^\(?[A-H].*\d/
const ROOT_H = /(^\(?|\/)H/g
const ROOT_B = /(^\(?|\/)B(?![b♭])/g
const BETWEEN_CHORDS = /^[|/–—-]+$/

const TAB_STOP = 4

const onTabStops = (row: string): string =>
  row
    .split('\t')
    .reduce(
      (before, after) =>
        `${before.padEnd((Math.floor(before.length / TAB_STOP) + 1) * TAB_STOP)}${after}`,
    )

const rowsOf = (text: string): string[] => text.split(/\r?\n/).map(onTabStops)

interface Token {
  readonly text: string
  readonly column: number
}

const tokensOf = (line: string): Token[] =>
  [...line.matchAll(/\S+/g)].map((match) => ({ text: match[0], column: match.index }))

const readSymbol = (text: string): Chord | null =>
  readChordSymbol(
    text
      .replace(/\*+$/, '')
      .replaceAll(ROOT_H, '$1B')
      .replace(/^\((.*)\)$/, '$1')
      .replaceAll('♭', 'b')
      .replaceAll('♯', '#'),
  )

const isMeantAsChord = ({ text }: Token): boolean =>
  !SUNG_WORD.test(text) && (readSymbol(text) !== null || ROOT_WITH_FIGURE.test(text))

const isChordLine = (tokens: readonly Token[]): boolean =>
  tokens.filter(isMeantAsChord).length * 2 > tokens.length

const cut = (lyric: string, from: number, to: number) => {
  const words = lyric.slice(from, to)
  const hyphen = /\S$/.test(words) && /^\S/.test(lyric.slice(to))
  return { words: words.trim(), hyphen }
}

const VOWEL = /[aeiouyäöüàâéèêëíìîïóòôúùûăâаеёиоуыэюяіїє]/i
const SILENT_END = /^[^aeiouyäöü]+es?[^\p{L}]*$/iu

const sings = (letters: string): boolean => VOWEL.test(letters)

function opensSyllable(word: string, at: number): boolean {
  const [before = '', first = '', second = ''] = [word.slice(0, at), word[at], word[at + 1]]
  return sings(before) && !sings(first) && sings(second)
}

interface Syllable {
  readonly from: number
  readonly to: number
}

function syllableAt(lyric: string, column: number): Syllable {
  const before = /\S*$/.exec(lyric.slice(0, column))?.[0] ?? ''
  const after = /^\S*/.exec(lyric.slice(column))?.[0] ?? ''
  const start = column - before.length
  const word = before + after
  if (after === '') return { from: column, to: column }
  const starts = Array.from(word, (_, at) => at).filter(
    (at) => at === 0 || (opensSyllable(word, at) && !SILENT_END.test(word.slice(at))),
  )
  const near = starts.reduce((best, at) =>
    Math.abs(at - before.length) <= Math.abs(best - before.length) ? at : best,
  )
  const next = starts.find((at) => at > near) ?? word.length
  return { from: start + near, to: start + next }
}

interface PlacedChord extends Token {
  readonly from: number
}

const overSyllables = (chords: readonly Token[], lyric: string): PlacedChord[] => {
  let free = 0
  return chords.map((token, index) => {
    const sung = syllableAt(lyric, token.column)
    const taken = sung.from < free
    const from = index === 0 ? 0 : taken ? Math.max(sung.to, free) : sung.from
    free = taken ? from : Math.max(from, sung.from) + 1
    return { ...token, from }
  })
}

const laid = (chords: readonly PlacedChord[], lyric: string, line: number): PastedSlot[] =>
  chords.map(({ text, column, from }, index) => {
    const next = chords[index + 1]?.from ?? Math.max(lyric.length, from)
    const { words, hyphen } = cut(lyric, from, next)
    return {
      written: text,
      chord: readSymbol(text),
      words,
      hyphen: next < lyric.length && hyphen,
      at: { line, column },
    }
  })

const numberLast = (name: string): string =>
  name.trim().replace(NUMBER_FIRST, (_, number: string, word: string) => `${word} ${number}`)

function namedSection(name: string): string | null {
  const said = numberLast(name)
  return NUMBERED_WORD.test(said) && sectionKindNamed(said) ? said : null
}

function chordsInWords(written: string, line: number): PastedLine | null {
  const brackets = [...written.matchAll(BRACKETED)]
  if (!brackets.some(([, text = '']) => isMeantAsChord({ text, column: 0 }))) return null
  const chords: PlacedChord[] = []
  let words = ''
  let read = 0
  for (const match of brackets) {
    const [whole, text = ''] = match
    words += written.slice(read, match.index)
    read = match.index + whole.length
    if (!text.startsWith('*') && text.trim() !== '' && !NO_CHORD.test(text))
      chords.push({ text, column: match.index + 1, from: chords.length === 0 ? 0 : words.length })
  }
  words += written.slice(read)
  const times = TIMES.exec(words.replaceAll(/[\s|/]/g, ''))
  const lyric = times || ONLY_BARLINES.test(words) ? '' : words
  return { slots: laid(chords, lyric, line), times: Number(times?.[1] ?? 1) }
}

interface Building {
  readonly name: string | null
  readonly times: number
  readonly lines: PastedLine[]
}

interface Pending {
  readonly tokens: readonly Token[]
  readonly times: number
  readonly line: number
}

const isBlank = (row: string): boolean => row.trim() === ''

const opensPart = (row: string): boolean =>
  BRACED.test(row) ||
  DIRECTIVE.test(row) ||
  HEADER.test(row) ||
  namedSection(BARE_HEADER.exec(row)?.[1] ?? '') !== null

const isPlainWords = (row: string): boolean =>
  !isBlank(row) &&
  !opensPart(row) &&
  !REMARK.test(row) &&
  !TABLATURE.test(row) &&
  chordsInWords(row, 0) === null &&
  !isChordLine(tokensOf(row))

interface Heading {
  readonly title: string
  readonly artist: string | undefined
  readonly end: number
}

function headingOf(rows: readonly string[]): Heading | null {
  const first = rows.findIndex((row) => !isBlank(row))
  const end = rows.findIndex((row, at) => at >= first && !isPlainWords(row))
  const below = rows.slice(end).find((row) => !isBlank(row))
  const after = rows[end]
  if (first < 0 || below === undefined || after === undefined) return null
  const alone = isBlank(after) || opensPart(after)
  const [title, artist, ...more] = rows.slice(first, end)
  if (!alone || title === undefined || more.length > 0) return null
  if (artist !== undefined && !opensPart(below)) return null
  return { title: title.trim(), artist: artist?.trim(), end }
}

export function readPastedChart(text: string): PastedChart {
  const rows = rowsOf(text)
  const heading = headingOf(rows)
  const said: Partial<Record<Directive, string>> = {
    ...(heading ? { title: heading.title } : {}),
    ...(heading?.artist ? { artist: heading.artist } : {}),
  }
  const sections: Building[] = []
  let pending: Pending | null = null
  let chorus: Building | null = null
  let ended = false
  let skipping = false
  const open = (name: string | null, times = 1): Building => {
    const opened = { name, times, lines: [] }
    sections.push(opened)
    ended = false
    return opened
  }
  const current = (): Building => {
    const last = sections.at(-1)
    return last && !ended ? last : open(null)
  }
  const flush = () => {
    if (pending)
      current().lines.push({
        slots: laid(overSyllables(pending.tokens, ''), '', pending.line),
        times: pending.times,
      })
    pending = null
  }
  const obey = (name: string, value: string) => {
    if (isDirective(name)) {
      if (value !== '') said[name] = value
    } else if (name.startsWith(START)) {
      const part = name.slice(START.length)
      skipping = !SUNG_PARTS.includes(part)
      if (skipping) return
      const opened = open((LABEL.exec(value)?.[2] ?? value) || part)
      if (part === CHORUS) chorus = opened
    } else if (name.startsWith(END)) {
      ended ||= !skipping
      skipping = false
    } else if (name === CHORUS && chorus) {
      open(chorus.name).lines.push(...chorus.lines.map(copied))
      ended = true
    } else if (name === 'comment' && sectionKindNamed(value)) open(value)
  }
  rows.forEach((raw, line) => {
    if (heading && line < heading.end) return
    const written = raw.replace(/\s+$/, '')
    if (written.trim() === '' || REMARK.test(written)) return flush()
    const braced = BRACED.exec(written)
    if (braced) {
      flush()
      const name = braced[1]?.toLowerCase() ?? ''
      obey(SHORT_NAMES[name] ?? name, braced[2] ?? '')
      return
    }
    if (skipping) return
    const directive = DIRECTIVE.exec(written)
    const name = directive?.[1]?.toLowerCase()
    if (directive && isDirective(name)) {
      flush()
      obey(name, directive[2] ?? '')
      return
    }
    const header = HEADER.exec(written)
    if (header) {
      flush()
      open(numberLast(header[1] ?? ''), Number(header[2] ?? 1))
      return
    }
    if (TABLATURE.test(written)) return flush()
    const bare = BARE_HEADER.exec(written)
    const named = bare && (!pending || written.includes(':')) ? namedSection(bare[1] ?? '') : null
    if (named !== null) {
      flush()
      open(named, Number(bare?.[2] ?? bare?.[3] ?? 1))
      return
    }
    const inWords = chordsInWords(written, line)
    if (inWords) {
      flush()
      current().lines.push(inWords)
      return
    }
    const opening = OPENS_LINE.exec(written)
    const opened = opening && namedSection(opening[2] ?? '')
    const beside = opened ? ' '.repeat(opening[1]?.length ?? 0) : ''
    const row = opened ? beside + written.slice(beside.length) : written
    const tokens = tokensOf(row).filter(
      ({ text: each }) => !BETWEEN_CHORDS.test(each) && !NO_CHORD.test(each),
    )
    if (tokens.length === 0) return flush()
    const times = tokens.length > 1 ? TIMES.exec(tokens.at(-1)?.text ?? '') : null
    const chords = times ? tokens.slice(0, -1) : tokens
    if (isChordLine(chords)) {
      flush()
      if (opened) open(opened)
      pending = { tokens: chords, times: Number(times?.[1] ?? 1), line }
      return
    }
    const over: Pending | null = pending
    pending = null
    current().lines.push(
      over
        ? {
            slots: laid(overSyllables(over.tokens, written), written, over.line),
            times: over.times,
          }
        : {
            slots: [{ written: '', chord: null, words: written.trim(), hyphen: false, at: null }],
            times: 1,
          },
    )
  })
  flush()
  return { ...said, sections: withHeldChords(playedAgain(inOneNaming(sections))) }
}

function inOneNaming(sections: readonly Building[]): Building[] {
  const writesH = sections.some(({ lines }) =>
    lines.some(({ slots }) => slots.some((slot) => slot.written.search(ROOT_H) >= 0)),
  )
  if (!writesH) return [...sections]
  const renamed = (slot: PastedSlot): PastedSlot => ({
    ...slot,
    chord: readSymbol(slot.written.replaceAll(ROOT_B, '$1Bb')),
  })
  return sections.map((section) => ({
    ...section,
    lines: section.lines.map((line) => ({ ...line, slots: line.slots.map(renamed) })),
  }))
}

const copied = (line: PastedLine): PastedLine => ({
  ...line,
  slots: line.slots.map((slot) => ({ ...slot })),
})

const playedAgain = (sections: readonly Building[]): Building[] =>
  sections.flatMap((section, at) => {
    if (section.lines.length > 0) return [section]
    const before = sections
      .slice(0, at)
      .findLast((each) => each.name === section.name && each.lines.length > 0)
    return before ? [{ ...section, lines: before.lines.map(copied) }] : []
  })

function withHeldChords(sections: readonly Building[]): PastedSection[] {
  const slots = sections.flatMap((section) => section.lines.flatMap((line) => line.slots))
  const first = slots.find((slot) => slot.chord !== null)
  let held = first ?? null
  return sections.map((section) => ({
    ...section,
    lines: section.lines.map((line) => ({
      ...line,
      slots: line.slots.map((slot) => {
        if (slot.at === null && held) return { ...slot, written: held.written, chord: held.chord }
        if (slot.chord) held = slot
        return slot
      }),
    })),
  }))
}

export const slotsToCheck = (chart: PastedChart): PastedSlot[] =>
  chart.sections.flatMap((section) =>
    section.lines.flatMap((line) =>
      line.slots.filter((slot) => slot.at !== null && slot.chord === null),
    ),
  )

export function withSlotWritten(text: string, slot: PastedSlot, typed: string): string {
  const symbol = typed.trim()
  if (!slot.at || symbol === '' || /\s/.test(symbol)) return text
  const { line, column } = slot.at
  const lines = rowsOf(text)
  const row = lines[line]
  if (row === undefined || row.slice(column, column + slot.written.length) !== slot.written)
    return text
  const after = row.slice(column + slot.written.length)
  if (row[column - 1] === '[' && after.startsWith(']')) {
    lines[line] = `${row.slice(0, column)}${symbol}${after}`
    return lines.join('\n')
  }
  const longer = symbol.length - slot.written.length
  const room = (/^ */.exec(after)?.[0].length ?? 0) - (after.trim() === '' ? 0 : 1)
  const kept =
    longer > 0 ? after.slice(Math.min(longer, Math.max(0, room))) : ' '.repeat(-longer) + after
  lines[line] = `${row.slice(0, column)}${symbol}${kept}`.replace(/\s+$/, '')
  return lines.join('\n')
}

export const chordsOfChart = (chart: PastedChart): Chord[] =>
  chart.sections.flatMap((section) =>
    section.lines.flatMap((line) => line.slots.flatMap((slot) => slot.chord ?? [])),
  )

const NEARLY = 2

export function keyOfChart(named: string | undefined, chords: readonly Chord[]): Key | null {
  const said = (named ?? '')
    .replace(/\s*major$/i, '')
    .replace(/\s*minor$/i, 'm')
    .replaceAll('♭', 'b')
    .replaceAll('♯', '#')
    .trim()
  const typed = said === '' ? null : parseKey(said.charAt(0).toUpperCase() + said.slice(1))
  if (typed) return typed
  const readings = keysOfChords(chords)
  const best = readings[0]
  const first = chords[0]
  const opening = readings.find(
    (reading) =>
      first !== undefined &&
      reading.score >= (best?.score ?? 0) - NEARLY &&
      pitchClassOf(reading.key.tonic) === pitchClassOf(first.root) &&
      reading.key.minor === hasMinorThird(first.quality),
  )
  return opening?.key ?? best?.key ?? null
}

export const keyOfPastedChart = (chart: PastedChart): Key | null =>
  keyOfChart(chart.key, chordsOfChart(chart))
