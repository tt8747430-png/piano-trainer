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
  readonly silent?: true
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
const BARE_DIRECTIVES: readonly (readonly [Directive, RegExp])[] = [
  ['tempo', /^\s*bpm\s*[:=]?\s*(\d+)\s*$/i],
  ['tempo', /^\s*(\d+)\s*bpm\s*$/i],
  ['tempo', /^[^\p{L}\d=]+=\s*(\d+)(?:\s*bpm)?\s*$/iu],
  [
    'capo',
    /^\s*capo(?:\s+(?:on|at|in))?(?:\s+the)?(?:\s+fret)?\s+(\d+(?:st|nd|rd|th)?(?:\s+fret)?)\s*$/i,
  ],
  [
    'tuning',
    /^\s*\(?(?:tun(?:ed|ing)\s+)?((?:½|1\/2|half|full|whole)[\s-]*step\s+(?:down|up))\)?\s*$/i,
  ],
]

interface Said {
  readonly name: Directive
  readonly value: string
}

function directiveIn(row: string): Said | null {
  const written = DIRECTIVE.exec(row)
  const named = written?.[1]?.toLowerCase()
  if (isDirective(named)) return { name: named, value: written?.[2] ?? '' }
  for (const [name, pattern] of BARE_DIRECTIVES) {
    const value = pattern.exec(row)?.[1]
    if (value !== undefined) return { name, value }
  }
  return null
}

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
const BRACKETED_HEAD = /^\s*\[([^\]]+)\]\s*(\S.*?)?\s*$/
const WRAPPED = /^(?:\*\*(.+)\*\*|<(.+)>|\((.+)\))/
const NAME_AND_TIMES = /^(.*?)(?:\s+|(?=\())(\(?(?:[xX×]\s*\d+|\d+\s*[xX×])\)?)$/
const NAME = /^[\p{L}\d][\p{L}\d -]*$/u
const AFTER_NAME = /[\s:–—-]+$/
const LETTER_OF_FORM = /^[A-H]\d?$/
const OPENS_LINE = /^(\s*([\p{L}\d][\p{L}\d -]*?)\s*:)\s+\S/u
const NUMBERED_WORD = /^([\p{L}-]+)(?:\s*(\d+))?$/u
const NUMBER_FIRST = /^(\d+)(?:-?\p{L}{1,2})?\s+([\p{L}-]+)$/u
const TABLATURE = /^\s*[A-Ga-g]?[#b]?\s*\|(?=.*--)[-\d\s|hpbrsxX/\\~()<>.:=*^v]*$/
export const NO_CHORD = /^\(?N\.?C\.?\)?$/
const SAME_BAR = '%'
const TIMES = /^\(?(?:[xX×]\s*(\d+)|(\d+)\s*[xX×])\)?$/
const BARLINE = /:?[|‖]+:?/g
const REPEATED_LINE = /^\s*[|‖]+:.*:[|‖]+\s*$/
const SUNG_WORD = /^[A-H][ho]$/
const ROOT_WITH_FIGURE = /^\(?[A-H].*\d/
const ROOT_H = /(^\(?|\/)H/g
const ROOT_B = /(^\(?|\/)B(?![b♭])/g
const KEY_H = /^\s*H/i
const KEY_B = /^B(?!\s*(?:b|♭|flat))/
const BETWEEN_CHORDS = /^[/.–—-]+$/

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
  readonly again?: true
  readonly column: number
}

const tokensOf = (line: string): Token[] =>
  [...line.matchAll(/\S+/g)].map((match) => ({ text: match[0], column: match.index }))

const withoutBarlines = (row: string): string =>
  row.replaceAll(BARLINE, (line) => ' '.repeat(line.length))

const timesIn = (text: string): number | null => {
  const [, after, before] = TIMES.exec(text) ?? []
  const times = after ?? before
  return times === undefined ? null : Math.max(1, Number(times))
}

interface PlayedRow<Each extends Token> {
  readonly tokens: readonly Each[]
  readonly last: readonly string[]
}

function withBarsAgain<Each extends Token>(
  tokens: readonly Each[],
  row: string,
  before: readonly string[],
): PlayedRow<Each> {
  const barlines = [...row.matchAll(BARLINE)].map(({ index }) => index)
  const barOf = ({ column }: Token) =>
    barlines.length === 0 ? column : barlines.findLastIndex((at) => at < column)
  let last = before
  let bar: number | undefined
  const played = tokens.flatMap((token): Each[] => {
    if (token.text === SAME_BAR && last.length > 0) {
      bar = undefined
      return last.map((text) => ({ ...token, text, again: true }))
    }
    last = barOf(token) === bar ? [...last, token.text] : [token.text]
    bar = barOf(token)
    return [token]
  })
  return { tokens: played, last }
}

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

const standsForBar = ({ text }: Token): boolean => NO_CHORD.test(text) || text === SAME_BAR

function isChordLine(tokens: readonly Token[]): boolean {
  const others = tokens.filter((token) => !standsForBar(token))
  if (others.length === 0) return tokens.length > 0
  return others.filter(isMeantAsChord).length * 2 > others.length
}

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

const joined = (
  before: Pick<PastedSlot, 'words' | 'hyphen'>,
  after: Pick<PastedSlot, 'words'>,
): string => [before.words, after.words].filter(Boolean).join(before.hyphen ? '' : ' ')

function wordsOffSilence(slots: readonly PastedSlot[]): PastedSlot[] {
  const sounding = slots.some(({ silent }) => !silent)
  const sungInSilence = slots.some(({ silent, words }) => silent && words !== '')
  if (!sungInSilence) return [...slots]
  if (!sounding) {
    const words = slots.reduce((sung, slot) => ({ ...slot, words: joined(sung, slot) }))
    return [{ written: '', chord: null, words: words.words, hyphen: false, at: null }]
  }
  const placed: PastedSlot[] = []
  let waiting: Pick<PastedSlot, 'words' | 'hyphen'> = { words: '', hyphen: false }
  for (const slot of slots) {
    if (!slot.silent) {
      placed.push({ ...slot, words: joined(waiting, slot) })
      waiting = { words: '', hyphen: false }
      continue
    }
    placed.push({ ...slot, words: '', hyphen: false })
    const last = placed.findLastIndex(({ silent }) => !silent)
    const before = placed[last]
    if (before) placed[last] = { ...before, words: joined(before, slot), hyphen: slot.hyphen }
    else waiting = { words: joined(waiting, slot), hyphen: slot.hyphen }
  }
  return placed
}

const laid = (chords: readonly PlacedChord[], lyric: string, line: number): PastedSlot[] =>
  wordsOffSilence(slotsOver(chords, lyric, line))

const slotsOver = (chords: readonly PlacedChord[], lyric: string, line: number): PastedSlot[] =>
  chords.map(({ text, again, column, from }, index) => {
    const next = chords[index + 1]?.from ?? Math.max(lyric.length, from)
    const { words, hyphen } = cut(lyric, from, next)
    return {
      written: text,
      chord: readSymbol(text),
      ...(NO_CHORD.test(text) ? { silent: true as const } : {}),
      words,
      hyphen: next < lyric.length && hyphen,
      at: again ? null : { line, column },
    }
  })

const numberLast = (name: string): string =>
  name.trim().replace(NUMBER_FIRST, (_, number: string, word: string) => `${word} ${number}`)

function namedSection(name: string): string | null {
  const said = numberLast(name)
  return NUMBERED_WORD.test(said) && sectionKindNamed(said) ? said : null
}

function chordsInWords(
  written: string,
  line: number,
  before: readonly string[] = [],
): (PastedLine & Pick<PlayedRow<Token>, 'last'>) | null {
  const brackets = [...written.matchAll(BRACKETED)]
  const isPlayed = (text: string) =>
    standsForBar({ text, column: 0 }) || isMeantAsChord({ text, column: 0 })
  if (!brackets.some(([, text = '']) => isPlayed(text))) return null
  const chords: PlacedChord[] = []
  let words = ''
  let read = 0
  for (const match of brackets) {
    const [whole, text = ''] = match
    words += written.slice(read, match.index)
    read = match.index + whole.length
    if (!text.startsWith('*') && text.trim() !== '')
      chords.push({ text, column: match.index + 1, from: chords.length === 0 ? 0 : words.length })
  }
  words += written.slice(read)
  const times = timesIn(words.replaceAll(/[\s|/]/g, ''))
  const lyric = times || ONLY_BARLINES.test(words) ? '' : words
  const { tokens, last } = withBarsAgain(chords, written, before)
  return { slots: laid(tokens, lyric, line), times: times ?? 1, last }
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

interface SectionHead {
  readonly name: string
  readonly times: number
}

function nameAndTimes(text: string): SectionHead {
  const [, name = text, signed = ''] = NAME_AND_TIMES.exec(text) ?? []
  return { name, times: timesIn(signed) ?? 1 }
}

export function bracketedHead(row: string): SectionHead | null {
  const [, inside, after] = BRACKETED_HEAD.exec(row) ?? []
  if (inside === undefined || NO_CHORD.test(inside)) return null
  const head = nameAndTimes(inside.trim())
  if (!LETTER_OF_FORM.test(head.name) && readSymbol(head.name)) return null
  if (after === undefined) return head
  const times = timesIn(after)
  return times === null ? null : { ...head, times }
}

function bareHead(row: string): SectionHead | null {
  const text = row
    .trim()
    .replace(WRAPPED, (_, ...wrapped: (string | undefined)[]) => wrapped.slice(0, 3).join(''))
    .replace(AFTER_NAME, '')
  const { name, times } = nameAndTimes(text)
  const written = name.replace(AFTER_NAME, '')
  const named = NAME.test(written) ? namedSection(written) : null
  return named === null ? null : { name: named, times }
}

const opensPart = (row: string): boolean =>
  BRACED.test(row) ||
  directiveIn(row) !== null ||
  bracketedHead(row) !== null ||
  bareHead(row) !== null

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
  const chordsInBrackets = rows.some(
    (row) => bracketedHead(row) === null && chordsInWords(row, 0) !== null,
  )
  const said: Partial<Record<Directive, string>> = {
    ...(heading ? { title: heading.title } : {}),
    ...(heading?.artist ? { artist: heading.artist } : {}),
  }
  const sections: Building[] = []
  let pending: Pending | null = null
  let chorus: Building | null = null
  let ended = false
  let skipping = false
  let lastBar: readonly string[] = []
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
    const directive = directiveIn(written)
    if (directive) {
      flush()
      obey(directive.name, directive.value)
      return
    }
    const head = bracketedHead(written)
    if (head && !(chordsInBrackets && readSymbol(head.name))) {
      flush()
      open(numberLast(head.name), head.times)
      return
    }
    if (TABLATURE.test(written)) return flush()
    const bare = !pending || written.includes(':') ? bareHead(written) : null
    if (bare) {
      flush()
      open(bare.name, bare.times)
      return
    }
    const inWords = chordsInWords(written, line, lastBar)
    if (inWords) {
      const { last, ...sung } = inWords
      lastBar = last
      flush()
      current().lines.push(sung)
      return
    }
    const opening = OPENS_LINE.exec(written)
    const opened = opening && namedSection(opening[2] ?? '')
    const beside = opened ? ' '.repeat(opening[1]?.length ?? 0) : ''
    const row = opened ? beside + written.slice(beside.length) : written
    const tokens = tokensOf(withoutBarlines(row)).filter(
      ({ text: each }) => !BETWEEN_CHORDS.test(each),
    )
    if (tokens.length === 0) return flush()
    const signed = tokens.length > 1 ? timesIn(tokens.at(-1)?.text ?? '') : null
    const chords = signed === null ? tokens : tokens.slice(0, -1)
    if (isChordLine(chords)) {
      flush()
      if (opened) open(opened)
      const played = withBarsAgain(chords, row, lastBar)
      lastBar = played.last
      pending = { tokens: played.tokens, times: signed ?? (REPEATED_LINE.test(row) ? 2 : 1), line }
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
  const inH = writesH(said.key, sections)
  return {
    ...said,
    ...(inH && said.key ? { key: said.key.replace(KEY_B, 'Bb').replace(KEY_H, 'B') } : {}),
    sections: withHeldChords(playedAgain(inH ? sections.map(namedInH) : sections)),
  }
}

const writesH = (key: string | undefined, sections: readonly Building[]): boolean =>
  KEY_H.test(key ?? '') ||
  sections.some(({ lines }) =>
    lines.some(({ slots }) => slots.some((slot) => slot.written.search(ROOT_H) >= 0)),
  )

const namedInH = (section: Building): Building => ({
  ...section,
  lines: section.lines.map((line) => ({
    ...line,
    slots: line.slots.map((slot) => ({
      ...slot,
      chord: readSymbol(slot.written.replaceAll(ROOT_B, '$1Bb')),
    })),
  })),
})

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
        if (slot.written === '' && held)
          return { ...slot, written: held.written, chord: held.chord }
        if (slot.chord) held = slot
        return slot
      }),
    })),
  }))
}

export const slotsToCheck = (chart: PastedChart): PastedSlot[] =>
  chart.sections.flatMap((section) =>
    section.lines.flatMap((line) =>
      line.slots.filter((slot) => slot.at !== null && slot.chord === null && !slot.silent),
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
