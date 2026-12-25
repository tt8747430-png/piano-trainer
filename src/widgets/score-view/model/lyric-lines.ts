import { beatCells, type CellBar } from '@/features/playback'
import type { Performance, PerformanceNote } from '@/shared/lib/arrangement'
import { beatsToTicks, type Syllable, type Tick } from '@/shared/lib/music'

export interface Span {
  readonly from: Tick
  readonly to: Tick
}

export interface SungWords {
  readonly text: string
  readonly goesOn: boolean
}

interface LyricSegment extends Span {
  readonly chord: number | null
  readonly verses: readonly SungWords[]
}

interface SungWord {
  readonly text: string
  readonly at: Tick
}

export interface LyricLine extends Span {
  readonly section: number
  readonly bars: readonly number[]
  readonly segments: readonly LyricSegment[]
  readonly words: readonly (readonly SungWord[])[]
  readonly sung: boolean
}

const staffRank = (note: PerformanceNote): number =>
  note.hand === 'staff' ? (note.staff ?? 0) : note.hand === 'rh' ? 1000 : 1001

function sungNotes(performance: Performance): PerformanceNote[] {
  const singing = performance.notes.filter((note) => note.lyrics)
  if (singing.length === 0) return []
  const staff = Math.min(...singing.map(staffRank))
  const onsets = new Map<Tick, PerformanceNote>()
  for (const note of singing) {
    if (staffRank(note) === staff && !onsets.has(note.startTick)) onsets.set(note.startTick, note)
  }
  return [...onsets.values()].sort((a, b) => a.startTick - b.startTick)
}

interface Building extends Span {
  readonly chord: number | null
  readonly sung: Syllable[][]
}

function wordsOf(syllables: readonly Syllable[]): SungWords {
  const text = syllables
    .map((syllable, i) =>
      i > 0 && !syllables[i - 1]?.hyphen ? ` ${syllable.text}` : syllable.text,
    )
    .join('')
  return { text, goesOn: syllables.at(-1)?.hyphen ?? false }
}

interface TimedSyllable {
  readonly syllable: Syllable
  readonly at: Tick
}

function timedWords(syllables: readonly TimedSyllable[]): SungWord[] {
  const words: { text: string; at: Tick }[] = []
  syllables.forEach(({ syllable, at }, i) => {
    const word = words.at(-1)
    if (word && syllables[i - 1]?.syllable.hyphen) word.text += syllable.text
    else words.push({ text: syllable.text, at })
  })
  const last = words.at(-1)
  if (last && syllables.at(-1)?.syllable.hyphen) last.text += '-'
  return words
}

function lineOf(
  performance: Performance,
  bars: readonly CellBar[],
  sung: readonly PerformanceNote[],
  verses: number,
): LyricLine {
  const segments: Building[] = []
  const open = (chord: number | null, span: Span) =>
    segments.push({ chord, ...span, sung: Array.from({ length: verses }, () => []) })
  const timed: TimedSyllable[][] = Array.from({ length: verses }, () => [])
  let held: string | null = null
  const starts = bars.map((each) => performance.bars[each.played]?.startTick ?? 0)
  bars.forEach((each, index) => {
    const bar = performance.bars[each.played]
    const start = starts[index] ?? 0
    if (!bar) return
    const end = start + beatsToTicks(bar.beats)
    if (bar.chords.length === 0) held = null
    const chords = bar.chords.flatMap((chord) => {
      const performed = performance.chords[chord]
      return performed ? [{ chord, ...performed }] : []
    })
    const notes = sung.filter((note) => note.startTick >= start && note.startTick < end)
    let next = 0
    for (const note of notes) {
      while (next < chords.length && (chords[next]?.startTick ?? Infinity) <= note.startTick) {
        showChord(chords[next++])
      }
      if (segments.length === 0) open(null, { from: start, to: start })
      const segment = segments.at(-1)
      note.lyrics?.forEach((syllable, verse) => {
        if (!syllable) return
        segment?.sung[verse]?.push(syllable)
        timed[verse]?.push({ syllable, at: note.startTick })
      })
    }
    while (next < chords.length) showChord(chords[next++])
  })

  function showChord(
    performed: { chord: number; symbol: string; startTick: Tick; durationTicks: Tick } | undefined,
  ) {
    if (!performed) return
    const span = { from: performed.startTick, to: performed.startTick + performed.durationTicks }
    const last = segments.at(-1)
    if (held === performed.symbol && last && last.chord !== null) {
      segments[segments.length - 1] = { ...last, to: span.to }
      return
    }
    held = performed.symbol
    open(performed.chord, span)
  }

  const first = bars[0]
  const last = bars.at(-1)
  const lastBar = last ? performance.bars[last.played] : undefined
  const from = starts[0] ?? 0
  const shown = segments.map(({ sung: syllables, ...segment }) => ({
    ...segment,
    verses: syllables.map(wordsOf),
  }))
  return {
    section: first?.section ?? 0,
    bars: bars.map((each) => each.written),
    from,
    to: (starts.at(-1) ?? from) + (lastBar ? beatsToTicks(lastBar.beats) : 0),
    segments: shown,
    words: timed.map(timedWords),
    sung: shown.some(({ verses: words }) => words.some(({ text }) => text !== '')),
  }
}

export function lyricLines(performance: Performance): LyricLine[] {
  const sung = sungNotes(performance)
  const verses = Math.max(0, ...sung.map((note) => note.lyrics?.length ?? 0))
  const lines: CellBar[][] = []
  for (const bar of beatCells(performance)) {
    const line = lines.at(-1)
    const previous = line?.at(-1)
    if (line && previous && previous.section === bar.section && previous.system === bar.system)
      line.push(bar)
    else lines.push([bar])
  }
  return lines.map((bars) => lineOf(performance, bars, sung, verses))
}

export function shownLines<Line extends LyricLine>(
  lines: readonly Line[],
): { readonly line: Line; readonly index: number; readonly starts: boolean }[] {
  const shown = lines.flatMap((line, index) =>
    line.sung || line.segments.some(({ chord }) => chord !== null) ? [{ line, index }] : [],
  )
  return shown.map((each, at) => ({
    ...each,
    starts: shown[at - 1]?.line.section !== each.line.section,
  }))
}

export function lineWords(line: LyricLine, verse = 0): string {
  const sung = line.segments.flatMap(({ verses }) => {
    const words = verses[verse]
    return words && words.text !== '' ? [words] : []
  })
  const text = sung.map((words) => `${words.text}${words.goesOn ? '' : ' '}`).join('')
  return sung.at(-1)?.goesOn ? `${text}-` : text.trim()
}

export function soundingChip(
  lines: readonly (LyricLine & { readonly copies?: readonly Tick[] })[],
  beat: Span,
): { readonly line: number; readonly segment: number } | null {
  let found: { line: number; segment: number } | null = null
  lines.forEach(({ segments, copies = [0] }, line) =>
    segments.forEach(({ chord, from, to }, segment) => {
      const sounds = copies.some((by) => from + by < beat.to && to + by > beat.from)
      if (chord !== null && sounds) found = { line, segment }
    }),
  )
  return found
}
