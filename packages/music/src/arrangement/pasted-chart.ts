import { readChordSymbol, type Chord } from '@piano/music'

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

const CHART_DIRECTIVES = ['title', 'artist', 'key', 'capo', 'tuning'] as const
type Directive = (typeof CHART_DIRECTIVES)[number]
const isDirective = (name: string | undefined): name is Directive =>
  CHART_DIRECTIVES.some((each) => each === name)

export interface PastedChart extends Readonly<Partial<Record<Directive, string>>> {
  readonly sections: readonly PastedSection[]
}

const DIRECTIVE = new RegExp(
  `^\\s*\\{?\\s*(${CHART_DIRECTIVES.join('|')})\\s*:\\s*(.*?)\\s*\\}?\\s*$`,
  'i',
)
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

function laid(chords: readonly Token[], lyric: string, line: number): PastedSlot[] {
  const starts = chords.reduce<number[]>((found, { column }, index) => {
    const sung = index === 0 ? 0 : syllableAt(lyric, column)
    return [...found, index > 0 && sung <= (found.at(-1) ?? 0) ? column : sung]
  }, [])
  return chords.map((token, index) => {
    const from = starts[index] ?? token.column
    const next = starts[index + 1] ?? Math.max(lyric.length, token.column)
    const { words, hyphen } = cut(lyric, from, next)
    return {
      written: token.text,
      chord: readSymbol(token.text),
      words,
      hyphen: next < lyric.length && hyphen,
      at: { line, column: token.column },
    }
  })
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
  const current = (): Building => {
    const last = sections.at(-1)
    if (last) return last
    const opened = { name: null, times: 1, lines: [] }
    sections.push(opened)
    return opened
  }
  const flush = () => {
    if (pending)
      current().lines.push({ slots: laid(pending.tokens, '', pending.line), times: pending.times })
    pending = null
  }
  text.split(/\r?\n/).forEach((raw, line) => {
    const written = raw.replace(/\s+$/, '').replaceAll('\t', '    ')
    if (written.trim() === '') return flush()
    const directive = DIRECTIVE.exec(written)
    const name = directive?.[1]?.toLowerCase()
    if (directive && isDirective(name)) {
      flush()
      const value = directive[2] ?? ''
      if (value !== '') said[name] = value
      return
    }
    const header = HEADER.exec(written)
    if (header) {
      flush()
      sections.push({ name: header[1]?.trim() ?? null, times: Number(header[2] ?? 1), lines: [] })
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
        ? { slots: laid(over.tokens, written, over.line), times: over.times }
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
  const longer = symbol.length - slot.written.length
  const room = (/^ */.exec(after)?.[0].length ?? 0) - (after.trim() === '' ? 0 : 1)
  const kept =
    longer > 0 ? after.slice(Math.min(longer, Math.max(0, room))) : ' '.repeat(-longer) + after
  lines[line] = `${row.slice(0, column)}${symbol}${kept}`.replace(/\s+$/, '')
  return lines.join('\n')
}
