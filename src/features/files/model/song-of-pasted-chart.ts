import { defaultPattern } from '@/entities/pattern'
import {
  keyText,
  readSharedSong,
  savedHeader,
  songTitle,
  TITLE_MAX,
  type Section,
  type SharedSong,
} from '@/entities/piece'
import {
  transposeChord,
  type PastedChart,
  type PastedLine,
  type PastedSection,
  type SectionKind,
} from '@/shared/lib/arrangement'
import {
  chordSymbol,
  hasMinorThird,
  keysOfChords,
  parseKey,
  pitchClass,
  pitchClassOf,
  transposedKey,
  type Chord,
  type Key,
} from '@/shared/lib/music'

const NAMES: readonly (readonly [RegExp, SectionKind])[] = [
  [/^(intro|вступление)$/i, 'intro'],
  [/^(verse|куплет)$/i, 'verse'],
  [/^(pre-?chorus|предприпев)$/i, 'preChorus'],
  [/^(chorus|refrain|hook|припев)$/i, 'chorus'],
  [/^(bridge|бридж)$/i, 'bridge'],
  [/^(interlude|instrumental|break|проигрыш)$/i, 'interlude'],
  [/^(solo|соло)$/i, 'solo'],
  [/^(outro|аутро)$/i, 'outro'],
  [/^(ending|coda|tag|концовка|кода)$/i, 'ending'],
]

export function sectionHead(name: string | null): Omit<Section, 'lines'> {
  if (name === null) return { kind: 'verse' }
  const [, word = name, number] = /^(.*?)\s*(\d+)?$/.exec(name.trim()) ?? []
  const kind = NAMES.find(([named]) => named.test(word))?.[1]
  if (!kind) return { kind: 'part', label: name.trim() }
  if (number === undefined) return { kind }
  return kind === 'verse'
    ? { kind, n: Number(number) }
    : { kind, detail: { en: number, ru: number } }
}

const MOST_SIGNED_REPEATS = 9

export function soundingShift(chart: Pick<PastedChart, 'capo' | 'tuning'>): number {
  const capo = Number.parseInt(chart.capo ?? '', 10)
  const tuning = chart.tuning ?? ''
  const down = /whole\s*step\s*down|D\s+G\s+C\s+F\s+A\s+D|-\s*2\b/i.test(tuning)
    ? 2
    : /half\s*step\s*down|E[b♭]\s+A[b♭]|D#\s+G#|-\s*1\b/i.test(tuning)
      ? 1
      : 0
  return (Number.isInteger(capo) && capo > 0 && capo < 12 ? capo : 0) - down
}

const chordsOf = (chart: PastedChart): Chord[] =>
  chart.sections.flatMap((section) =>
    section.lines.flatMap((line) => line.slots.flatMap((slot) => slot.chord ?? [])),
  )

export function writtenKey(chart: PastedChart): Key | null {
  const said = (chart.key ?? '')
    .replace(/\s*major$/i, '')
    .replace(/\s*minor$/i, 'm')
    .replaceAll('♭', 'b')
    .replaceAll('♯', '#')
    .trim()
  const typed = said === '' ? null : parseKey(said.charAt(0).toUpperCase() + said.slice(1))
  if (typed) return typed
  const chords = chordsOf(chart)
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

const NEARLY = 2

export const soundingSymbol = (chord: Chord, written: Key, sounding: Key): string =>
  chordSymbol(transposeChord(chord, written.tonic, sounding.tonic))

export interface ChartSong {
  readonly key: Key
  readonly song: SharedSong
}

interface WrittenLine {
  readonly bars: readonly string[]
  readonly words: readonly string[]
}

const copies = <T>(times: number, made: () => readonly T[]): T[] =>
  Array.from({ length: times }, made).flat()

function signed(lines: readonly WrittenLine[], times: number): WrittenLine[] {
  if (times === 1) return [...lines]
  if (times > MOST_SIGNED_REPEATS) return copies(times, () => lines)
  const last = lines.length - 1
  return lines.map((line, at) => ({
    ...line,
    bars: line.bars.map((bar, b) => {
      const opens = at === 0 && b === 0 ? `|: ${bar}` : bar
      return at === last && b === line.bars.length - 1
        ? `${opens} ${times === 2 ? ':|' : `:|x${times}`}`
        : opens
    }),
  }))
}

export function songOfPastedChart(
  chart: PastedChart,
  title: string,
  subtitle: string | null,
): ChartSong | null {
  const written = writtenKey(chart)
  const name = songTitle(title.trim().slice(0, TITLE_MAX))
  if (!written || !name) return null
  const key = transposedKey(written, pitchClass(soundingShift(chart)))
  const symbol = (chord: Chord) => soundingSymbol(chord, written, key)
  const lineOf = (line: PastedLine): WrittenLine | null => {
    const bars = line.slots.flatMap((slot) => (slot.chord ? [symbol(slot.chord)] : []))
    if (bars.length !== line.slots.length) return null
    return {
      bars,
      words: line.slots.map((slot) => (slot.hyphen ? `${slot.words}-` : slot.words)),
    }
  }
  const sectionOf = (section: PastedSection): Section | null => {
    const read = section.lines.map(lineOf)
    if (read.some((line) => line === null)) return null
    const lines = read.flatMap((line, at) => {
      const times = section.lines[at]?.times ?? 1
      if (!line) return []
      return section.times > 1 ? copies(times, () => [line]) : signed([line], times)
    })
    const laid = signed(lines, section.times)
    const words = laid.map((line) => line.words)
    return {
      ...sectionHead(section.name),
      lines: laid.map((line) => line.bars.join(' ')),
      ...(words.some((line) => line.some((each) => each !== '')) ? { words } : {}),
    }
  }
  const sections = chart.sections.filter((section) => section.lines.length > 0).map(sectionOf)
  if (sections.length === 0 || sections.some((section) => section === null)) return null
  const header = savedHeader({ composer: chart.artist ?? '', subtitle: subtitle ?? '' })
  const song = readSharedSong({
    title: name,
    key: keyText(key),
    meter: '4/4',
    tempo: 80,
    pattern: defaultPattern('song'),
    sections: sections.flatMap((section) => section ?? []),
    ...(header ? { header } : {}),
  })
  return song ? { key, song } : null
}
