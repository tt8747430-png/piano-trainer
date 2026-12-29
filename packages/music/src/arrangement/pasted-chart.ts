import { readChordSymbol, type Chord } from '@piano/music'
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

const DIRECTIVE = new RegExp(`^\\s*(${CHART_DIRECTIVES.join('|')})\\s*:\\s*(.*?)\\s*$`, 'i')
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
const HEADER = /^\s*\[([^\]]+)\]\s*(?:[xX×]\s*(\d+))?\s*$/
const TIMES = /^[xX×](\d+)$/
const SUNG_WORD = /^[A-G][ho]$/
const ROOT_WITH_FIGURE = /^\(?[A-G].*\d/
const BARLINE = /^[|/]+$/

interface Token {
  readonly text: string
  readonly column: number
}

const tokensOf = (line: string): Token[] =>
  [...line.matchAll(/\S+/g)].map((match) => ({ text: match[0], column: match.index }))

const readSymbol = (text: string): Chord | null =>
  readChordSymbol(
    text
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

function syllableAt(lyric: string, column: number): number {
  const before = /\S*$/.exec(lyric.slice(0, column))?.[0] ?? ''
  const after = /^\S*/.exec(lyric.slice(column))?.[0] ?? ''
  if (before === '' || after === '') return column
  const start = column - before.length
  const word = before + after
  const starts = Array.from(word, (_, at) => at).filter(
    (at) => at === 0 || (opensSyllable(word, at) && !SILENT_END.test(word.slice(at))),
  )
  const near = starts.reduce((best, at) =>
    Math.abs(at - before.length) <= Math.abs(best - before.length) ? at : best,
  )
  return start + near
}

interface PlacedChord extends Token {
  readonly from: number
}

const overSyllables = (chords: readonly Token[], lyric: string): PlacedChord[] =>
  chords.reduce<PlacedChord[]>((placed, token, index) => {
    const sung = index === 0 ? 0 : syllableAt(lyric, token.column)
    const from = index > 0 && sung <= (placed.at(-1)?.from ?? 0) ? token.column : sung
    return [...placed, { ...token, from }]
  }, [])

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
    if (!text.startsWith('*') && text.trim() !== '')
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

export function readPastedChart(text: string): PastedChart {
  const said: Partial<Record<Directive, string>> = {}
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
      const again = chorus.lines.map((line) => ({
        ...line,
        slots: line.slots.map((slot) => ({ ...slot })),
      }))
      open(chorus.name).lines.push(...again)
      ended = true
    } else if (name === 'comment' && sectionKindNamed(value)) open(value)
  }
  text.split(/\r?\n/).forEach((raw, line) => {
    const written = raw.replace(/\s+$/, '').replaceAll('\t', '    ')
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
      open(header[1]?.trim() ?? null, Number(header[2] ?? 1))
      return
    }
    const inWords = chordsInWords(written, line)
    if (inWords) {
      flush()
      current().lines.push(inWords)
      return
    }
    const tokens = tokensOf(written).filter((token) => !BARLINE.test(token.text))
    const times = tokens.length > 1 ? TIMES.exec(tokens.at(-1)?.text ?? '') : null
    const chords = times ? tokens.slice(0, -1) : tokens
    if (isChordLine(chords)) {
      flush()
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
  return { ...said, sections: withHeldChords(sections) }
}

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
  const lines = text.split(/\r?\n/)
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
