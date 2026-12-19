import {
  NO_MARKS,
  isSheetMeter,
  type ChordSheet,
  type SectionMarks,
  type SheetSection,
} from '@/shared/lib/arrangement'
import { beatsPerBar, chordSymbol, parseKey, readChordSymbol, type Meter } from '@/shared/lib/music'
import { NO_CHORD, repeatTimes } from './bar-tokens'
import { isKeyText, keyText, type KeyText } from './key-text'
import type { PieceMusic } from './music'
import { hasFlows } from './flows'
import { lineTokens, markedSections, sectionToken, type SectionMark } from './section-mark'

export interface ChordTrack {
  readonly key: KeyText
  readonly meter: Meter
  readonly lines: readonly string[]
}

const BARS_IN_A_LINE = 4
const REPEAT_START = '|:'
const REPEAT_END = ':|'

function markOf(section: SheetSection): SectionMark {
  const { intro, mains, into, ending } = section.marks
  return {
    kind: section.kind,
    ...(section.variation === 1 ? {} : { variation: section.variation }),
    ...(intro === null ? {} : { intro }),
    ...(mains.some((main) => main !== null) ? { mains } : {}),
    ...(into === null ? {} : { into }),
    ...(ending === null ? {} : { ending }),
  }
}

function linesOfSection(section: SheetSection, perBar: number): string[] {
  const bars = section.bars.map((bar) => {
    const [only] = bar.chords
    return only && bar.chords.length === 1 && only.beats === perBar
      ? chordSymbol(only.chord)
      : bar.chords.map(({ chord, beats }) => `${chordSymbol(chord)}@${beats}`).join('-')
  })
  const repeated = section.repeats > 1 && bars.length > 0
  const written = repeated
    ? [
        REPEAT_START,
        ...bars.slice(0, -1),
        bars.at(-1) ?? NO_CHORD,
        section.repeats === 2 ? REPEAT_END : `${REPEAT_END}x${section.repeats}`,
      ]
    : bars.length > 0
      ? bars
      : [NO_CHORD]
  const lines: string[] = []
  let line: string[] = []
  let counted = 0
  for (const token of written) {
    line.push(token)
    if (token === REPEAT_START || token.startsWith(REPEAT_END)) continue
    counted += 1
    if (counted % BARS_IN_A_LINE === 0) {
      lines.push(line.join(' '))
      line = []
    }
  }
  const rest = line.join(' ')
  if (rest.startsWith(REPEAT_END)) lines[lines.length - 1] = `${lines.at(-1) ?? ''} ${rest}`
  else if (rest !== '') lines.push(rest)
  const [first = NO_CHORD, ...after] = lines
  return [`${sectionToken(markOf(section))} ${first}`, ...after]
}

export function chordTrackOf(sheet: ChordSheet): ChordTrack | null {
  const key = keyText(sheet.key)
  if (!isKeyText(key) || parseKey(key) === null) return null
  const perBar = beatsPerBar(sheet.meter)
  return {
    key,
    meter: sheet.meter,
    lines: sheet.sections.flatMap((section) => linesOfSection(section, perBar)),
  }
}

function marksOf(mark: SectionMark): SectionMarks {
  return {
    ...NO_MARKS,
    intro: mark.intro ?? null,
    mains: mark.mains ?? [],
    into: mark.into ?? null,
    ending: mark.ending ?? null,
  }
}

const BAR_BEATS = /^(.+)@([1-8])$/

function barOf(token: string, perBar: number): SheetSection['bars'][number] | null {
  const chords = token.split('-').map((part) => {
    const timed = BAR_BEATS.exec(part)
    const chord = readChordSymbol(timed?.[1] ?? part)
    return chord ? { chord, beats: timed ? Number(timed[2]) : perBar } : null
  })
  const read = chords.flatMap((chord) => (chord ? [chord] : []))
  return read.length === chords.length ? { chords: read } : null
}

function sectionOf(
  mark: SectionMark,
  lines: readonly string[],
  perBar: number,
): SheetSection | null {
  const [head, ...rest] = lines
  if (head === undefined) return null
  const tokens = [...lineTokens(head).slice(1), ...rest.flatMap(lineTokens)]
  const empty = tokens.length === 1 && tokens[0] === NO_CHORD
  const opens = tokens[0] === REPEAT_START
  const close = opens ? tokens.at(-1) : undefined
  const times = close === REPEAT_END ? 2 : close ? repeatTimes(close)?.times : undefined
  if (opens && times === undefined) return null
  const written = opens ? tokens.slice(1, -1) : empty ? [] : tokens
  const bars = written.map((token) => barOf(token, perBar))
  if (!bars.every((bar) => bar !== null)) return null
  const { n, label, last, detail, pattern } = mark
  if ([n, label, last, detail, pattern].some((field) => field !== undefined)) return null
  return {
    kind: mark.kind,
    repeats: times ?? 1,
    variation: mark.variation ?? 1,
    marks: marksOf(mark),
    bars: bars.flatMap((bar) => (bar ? [bar] : [])),
  }
}

export function sheetOfTrack(track: ChordTrack): ChordSheet | null {
  const key = parseKey(track.key)
  if (!key || !isSheetMeter(track.meter) || track.lines.length === 0) return null
  const perBar = beatsPerBar(track.meter)
  const sections = markedSections(track.lines).map(({ mark, lines }) =>
    sectionOf(mark, lines, perBar),
  )
  if (!sections.every((section) => section !== null)) return null
  const sheet: ChordSheet = {
    key,
    meter: track.meter,
    sections: sections.flatMap((section) => (section ? [section] : [])),
  }
  const again = chordTrackOf(sheet)
  return again && again.lines.join('\n') === track.lines.join('\n') ? sheet : null
}

export function chordTrackOfSong(music: PieceMusic): ChordTrack | null {
  const { key, meter, lines, staves, hands, ossia, lyrics, words } = music
  if (staves?.length || hands || ossia || lyrics?.length || words?.length || hasFlows(music))
    return null
  const track = { key, meter, lines }
  return sheetOfTrack(track) ? track : null
}

export function sheetOfSong(music: PieceMusic): ChordSheet | null {
  const track = chordTrackOfSong(music)
  return track ? sheetOfTrack(track) : null
}
