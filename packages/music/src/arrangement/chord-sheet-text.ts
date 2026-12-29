import { beatsPerBar, chordSymbol, keySymbol, parseKey, readChordSymbol } from '@piano/music'
import {
  CHORD_BEATS,
  isSheetMeter,
  isArrangerNumber,
  isInto,
  isMain,
  isVariation,
  NO_MARKS,
  SECTION_REPEATS,
  sectionKindNamed,
  type ChordSheet,
  type SectionKind,
  type SheetChord,
  type SheetSection,
} from './chord-sheet'
import { DIRECTIVE, HEADER, keyOfChart, NO_CHORD, readPastedChart } from './pasted-chart'

export function sheetToText(sheet: ChordSheet): string {
  const bar = beatsPerBar(sheet.meter)
  const sections = sheet.sections.map((section) => {
    const head = [
      section.kind,
      ...(section.repeats === 1 ? [] : [`x${section.repeats}`]),
      ...(section.variation === 1 ? [] : [`v${section.variation}`]),
      ...marksText(section.marks),
    ].join(' ')
    const bars = section.bars.map((each) =>
      each.chords
        .map(({ chord, beats }) => chordSymbol(chord) + (beats === bar ? '' : `:${beats}`))
        .join(' '),
    )
    return `${head}: ${bars.join(' | ')}`.trimEnd()
  })
  return [`${keySymbol(sheet.key)} ${sheet.meter}`, ...sections].join('; ')
}

const CHART_BARS = 4

export function sheetChart(
  sheet: ChordSheet,
  heading: { readonly title: string; readonly tempo: number },
  sectionName: (kind: SectionKind) => string,
): string {
  const bar = beatsPerBar(sheet.meter)
  const sections = sheet.sections.map((section) => {
    const bars = section.bars.map((each) =>
      each.chords
        .map(({ chord, beats }) => chordSymbol(chord) + (beats === bar ? '' : `:${beats}`))
        .join(' '),
    )
    const lines = Array.from(
      { length: Math.ceil(bars.length / CHART_BARS) },
      (_, line) => `| ${bars.slice(line * CHART_BARS, (line + 1) * CHART_BARS).join(' | ')} |`,
    )
    const name = sectionName(section.kind) + (section.repeats === 1 ? '' : ` ×${section.repeats}`)
    return [name, ...lines].join('\n')
  })
  const head = `${keySymbol(sheet.key)} · ${sheet.meter} · ${heading.tempo} BPM`
  return [heading.title, head, ...sections].join('\n\n') + '\n'
}

const CHART_HEAD = /^([^·]+?)\s*·\s*(\d+\/\d+)(?:\s*·\s*(\d+)\s*BPM)?$/i
const CHART_TIMES = /\s*[×x]\s*(\d+)$/i

export interface ReadChart {
  readonly sheet: ChordSheet
  readonly title: string | null
  readonly tempo: number | null
}

interface WrittenSection {
  readonly name: string | null
  readonly repeats: number
  readonly bars: string[]
}

interface WrittenChart {
  title: string | null
  key?: string | undefined
  meter?: string | undefined
  tempo?: string | undefined
  readonly sections: WrittenSection[]
}

const SAME_BAR = '%'

const startsWithChord = (row: string) => readChordSymbol(row.split(/[\s|:]/)[0] ?? '') !== null

const isBarRow = (row: string) => row.startsWith('|') || (row.includes('|') && startsWithChord(row))

function barsOfRow(row: string, before: string | undefined): string[] {
  const bars: string[] = []
  for (const part of row.split('|')) {
    const words = part.split(/\s+/).filter(Boolean)
    const held = bars.at(-1) ?? before
    const chords = words.filter((word) => !NO_CHORD.test(word))
    if (words.includes(SAME_BAR)) bars.push(...(held ? [held] : []))
    else if (chords.length > 0) bars.push(chords.join(' '))
    else if (words.length > 0) bars.push(...(held?.split(' ').slice(-1) ?? []))
  }
  return bars
}

function sharedOut(bar: string, beats: number): string {
  const chords = bar.split(' ').filter((word) => readChordSymbol(word.split(':')[0] ?? ''))
  if (chords.length < 2 || chords.some((word) => word.includes(':'))) return bar
  const each = Math.floor(beats / chords.length)
  if (each === 0) return bar
  const first = beats - each * (chords.length - 1)
  return chords.map((chord, at) => `${chord}:${at === 0 ? first : each}`).join(' ')
}

function readBarred(plain: string): WrittenChart {
  const chart: WrittenChart = { title: null, sections: [] }
  let headed = false
  const open = (name: string | null, repeats = 1) => {
    const section: WrittenSection = { name, repeats, bars: [] }
    chart.sections.push(section)
    return section
  }
  for (const raw of plain.split(/\r?\n/)) {
    const each = raw.trim()
    if (each === '') continue
    const said = CHART_HEAD.exec(each)
    const [, directive, value] = DIRECTIVE.exec(each) ?? []
    const [, bracketed, bracketedTimes] = HEADER.exec(each) ?? []
    if (said && !headed) {
      headed = true
      Object.assign(chart, { key: said[1], meter: said[2], tempo: said[3] })
    } else if (isBarRow(each)) {
      const section = chart.sections.at(-1) ?? open(null)
      section.bars.push(
        ...barsOfRow(each, chart.sections.findLast(({ bars }) => bars.length > 0)?.bars.at(-1)),
      )
    } else if (directive !== undefined) {
      const name = directive.toLowerCase()
      if (name === 'title') chart.title = value ?? null
      if (name === 'key') chart.key = value
      if (name === 'time') chart.meter = value
      if (name === 'tempo') chart.tempo = value
    } else if (bracketed !== undefined) {
      open(bracketed, Number(bracketedTimes ?? 1))
    } else if (!headed && chart.title === null && chart.sections.length === 0) {
      chart.title = each
    } else {
      const times = CHART_TIMES.exec(each)
      open(times ? each.slice(0, times.index).trim() : each, Number(times?.[1] ?? 1))
    }
  }
  return chart
}

function readSung(plain: string): WrittenChart {
  const { title, key, time, tempo, sections } = readPastedChart(plain)
  return {
    title: title ?? null,
    key,
    meter: time,
    tempo,
    sections: sections.map(({ name, times, lines }) => ({
      name,
      repeats: times,
      bars: lines.flatMap((line) =>
        Array.from({ length: line.times }, () =>
          line.slots.flatMap(({ chord }) => (chord ? [chordSymbol(chord)] : [])),
        ).flat(),
      ),
    })),
  }
}

export function readChart(
  text: string,
  sectionKind: (name: string) => SectionKind | null,
): ReadChart | null {
  const plain = text.replaceAll('♭', 'b').replaceAll('♯', '#')
  const line = plain.trim()
  if (!line.includes('\n') && line.includes(';')) {
    const sheet = textToSheet(line)
    return sheet ? { sheet, title: null, tempo: null } : null
  }
  const barred = readBarred(plain)
  const chart = barred.sections.some(({ bars }) => bars.length > 0) ? barred : readSung(plain)
  const meter = isSheetMeter(chart.meter) ? chart.meter : '4/4'
  const written = chart.sections
    .filter(({ bars }) => bars.length > 0)
    .map(({ name, repeats, bars }) => {
      const kind = (name && (sectionKind(name) ?? sectionKindNamed(name))) || 'verse'
      const laid = bars.map((bar) => sharedOut(bar, beatsPerBar(meter)))
      return `${kind}${repeats === 1 ? '' : ` x${repeats}`}: ${laid.join(' | ')}`
    })
  const read = textToSheet([`C ${meter}`, ...written].join('; '))
  if (!read) return null
  const chords = read.sections.flatMap(({ bars }) =>
    bars.flatMap((bar) => bar.chords.map(({ chord }) => chord)),
  )
  const tempo = Number.parseInt(chart.tempo ?? '', 10)
  return {
    sheet: { ...read, key: keyOfChart(chart.key, chords) ?? read.key },
    title: chart.title,
    tempo: Number.isInteger(tempo) ? tempo : null,
  }
}

function marksText(marks: SheetSection['marks']): string[] {
  const mains = marks.mains.map((main) => main ?? '-').join('')
  return [
    ...(marks.intro === null ? [] : [`i${marks.intro}`]),
    ...(mains.replaceAll('-', '') === '' ? [] : [`m${mains}`]),
    ...(marks.into === null ? [] : [marks.into]),
    ...(marks.ending === null ? [] : [`e${marks.ending}`]),
  ]
}

function readMarks(head: readonly string[]): SheetSection['marks'] {
  const numbered = (letter: string) => {
    const value = Number(
      head.find((word) => new RegExp(`^${letter}\\d$`, 'i').test(word))?.slice(1),
    )
    return isArrangerNumber(value) ? value : null
  }
  const mains = head.find((word) => /^m[a-d-]+$/i.test(word))
  const into = head.map((word) => word.toLowerCase()).find(isInto)
  return {
    ...NO_MARKS,
    intro: numbered('i'),
    mains: mains
      ? [...mains.slice(1).toUpperCase()].map((letter) => (isMain(letter) ? letter : null))
      : [],
    into: into ?? null,
    ending: numbered('e'),
  }
}

const bounded = (text: string | undefined, min: number, max: number, otherwise: number) => {
  const value = Number(text)
  return Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : otherwise
}

function layIntoBars(chords: readonly SheetChord[], perBar: number): { chords: SheetChord[] }[] {
  const bars: { chords: SheetChord[] }[] = []
  let filled = perBar
  for (const chord of chords) {
    if (filled >= perBar) {
      bars.push({ chords: [] })
      filled = 0
    }
    bars[bars.length - 1]?.chords.push(chord)
    filled += chord.beats
  }
  return bars
}

function readSection(text: string, bar: number): SheetSection | null {
  const colon = text.indexOf(':')
  const head = (colon < 0 ? text : text.slice(0, colon)).trim().split(/\s+/)
  const kind = sectionKindNamed(head[0] ?? '')
  if (!kind) return null
  const repeats = head.find((word) => /^x\d+$/i.test(word))?.slice(1)
  const variation = head.find((word) => /^v\d+$/i.test(word))?.slice(1)
  const bars = (colon < 0 ? '' : text.slice(colon + 1))
    .split('|')
    .map((part) => ({
      chords: part
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .flatMap((word): SheetChord[] => {
          const [symbol = '', beats] = word.split(':')
          const chord = readChordSymbol(symbol)
          return chord
            ? [{ chord, beats: bounded(beats, CHORD_BEATS.min, CHORD_BEATS.max, bar) }]
            : []
        }),
    }))
    .filter((each) => each.chords.length > 0)
  const laid =
    !text.includes('|') && bars.length === 1 ? layIntoBars(bars[0]?.chords ?? [], bar) : bars
  const v = Number(variation)
  return {
    kind,
    repeats: bounded(repeats, SECTION_REPEATS.min, SECTION_REPEATS.max, 1),
    variation: isVariation(v) ? v : 1,
    marks: readMarks(head),
    bars: laid,
  }
}

const SHEET_HEAD = /^(.*?)(?:\s+(\d+\/\d+))?$/

export function textToSheet(text: string): ChordSheet | null {
  const [first = '', ...rest] = text.split(';')
  const [, keyText = '', meterText] = SHEET_HEAD.exec(first.trim()) ?? []
  const key = parseKey(keyText) ?? parseKey(keyText.charAt(0).toUpperCase() + keyText.slice(1))
  if (!key) return null
  const meter = isSheetMeter(meterText) ? meterText : '4/4'
  const bar = beatsPerBar(meter)
  const sections = rest.flatMap((part) => readSection(part, bar) ?? [])
  return sections.length > 0 ? { key, meter, sections } : null
}
