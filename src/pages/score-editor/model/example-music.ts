import type { Lesson, LessonBlock } from '@/entities/lesson'
import { defaultPattern } from '@/entities/pattern'
import {
  keyText,
  readMusic,
  sectionToken,
  writeBar,
  writeHand,
  writeStaff,
  type PieceMusic,
} from '@/entities/piece'
import {
  beatsPerBar,
  beatsToTicks,
  C_MAJOR,
  beatIsDotted,
  TICKS_PER_BEAT,
  writtenName,
  type Midi,
  type SpelledNote,
  type Tick,
} from '@piano/music'
import type { ChartBar } from '@piano/music/arrangement'
import { NOTE_LINE_METERS, noteLine, type NoteLineMeter } from '@/shared/lib/schedule'
import { isOneOf } from '@piano/ui/lib'

export type NotesBlock = Extract<LessonBlock, { kind: 'notes' }>

const isLineMeter = isOneOf(NOTE_LINE_METERS)

interface LineNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly startTick: Tick
  readonly durationTicks: Tick
}

const spans = (count: number, ticks: Tick) =>
  Array.from({ length: count }, (_, bar) => ({ startTick: bar * ticks, ticks }))

export function exampleMusic(block: NotesBlock): PieceMusic {
  const key = block.key ?? C_MAJOR
  const meter = block.meter ?? '4/4'
  const upper = noteLine(block.notes, { hand: block.clef === 'bass' ? 'lh' : 'rh', meter, key })
  const lower = block.bass === undefined ? null : noteLine(block.bass, { hand: 'lh', meter, key })
  const beats = beatsPerBar(meter)
  const ticks = beatsToTicks(beats)
  const count = Math.max(upper.bars.length, lower?.bars.length ?? 0)
  const bars = spans(count, ticks)
  const barTicks = bars.map(() => ticks)
  const bar = writeBar({ chords: [], beats }, meter)
  const byBar = (notes: readonly LineNote[]) =>
    bars.map(({ startTick }) =>
      notes
        .filter((each) => each.startTick >= startTick && each.startTick < startTick + ticks)
        .map((each) => ({ ...each, startTick: each.startTick - startTick })),
    )
  const silent = writeHand(
    bars.map(() => []),
    barTicks,
  )
  return {
    key: keyText(key),
    meter,
    tempo: 72,
    pattern: defaultPattern('song'),
    lines: [[sectionToken({ kind: 'verse' }), ...bars.map(() => bar)].join(' ')],
    ...(lower === null
      ? {
          staves: [
            {
              ...(block.clef === 'bass' ? { clef: 'bass' as const } : {}),
              notes: writeStaff(upper.notes, bars),
            },
          ],
          leadSheet: true,
          hands: { rh: silent, lh: silent },
        }
      : {
          hands: {
            rh: writeHand(byBar(upper.notes), barTicks),
            lh: writeHand(byBar(lower.notes), barTicks),
          },
        }),
  }
}

export type ExampleRefusal =
  'marks' | 'chordSymbols' | 'chords' | 'staves' | 'rhythm' | 'timeSignature' | 'empty'

const PLAIN_BAR: ReadonlySet<string> = new Set<keyof ChartBar>([
  'chords',
  'beats',
  'beatsBeforeChords',
  'hands',
])

const VALUES: readonly (readonly [number, string])[] = [
  [4, '1'],
  [3, '2.'],
  [2, '2'],
  [1.5, '4.'],
  [1, '4'],
  [0.75, '8.'],
  [0.5, '8'],
  [0.375, '16.'],
  [0.25, '16'],
]

function valuesOf(ticks: Tick, perQuarter: number): string[] | null {
  const out: string[] = []
  let left = ticks
  for (const [quarters, value] of VALUES) {
    const length = quarters * perQuarter
    while (left >= length - 0.5) {
      out.push(value)
      left -= length
    }
  }
  return Math.abs(left) < 0.5 ? out : null
}

const token = (name: string, value: string) =>
  value === '4' && name !== 'r' ? name : `${name}/${value}`

function lineText(
  notes: readonly (LineNote & { readonly marked: boolean })[],
  meter: NoteLineMeter,
): string | ExampleRefusal {
  const perQuarter = beatIsDotted(meter) ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT
  const sorted = [...notes].sort((a, b) => a.startTick - b.startTick)
  const tokens: string[] = []
  let running: Tick = 0
  for (const each of sorted) {
    if (each.marked) return 'marks'
    if (each.startTick < running) return 'chords'
    if (each.startTick > running) {
      const rests = valuesOf(each.startTick - running, perQuarter)
      if (!rests) return 'rhythm'
      tokens.push(...rests.map((value) => token('r', value)))
    }
    const parts = valuesOf(each.durationTicks, perQuarter)
    if (!parts) return 'rhythm'
    const name = writtenName(each.midi, each.spelled)
    tokens.push(
      ...parts.map((value, at) => `${token(name, value)}${at < parts.length - 1 ? '~' : ''}`),
    )
    running = each.startTick + each.durationTicks
  }
  return tokens.join(' ')
}

export function exampleBlock(
  music: PieceMusic,
  block: NotesBlock,
): { ok: true; block: NotesBlock } | { ok: false; why: ExampleRefusal } {
  const { chart, staves } = readMusic(music)
  if (!isLineMeter(chart.meter)) return { ok: false, why: 'timeSignature' }
  const bars = chart.sections.flatMap((section) => section.systems.flat())
  if (bars.some((bar) => bar.keyChange || bar.meterChange))
    return { ok: false, why: 'timeSignature' }
  if (bars.some((bar) => bar.chords.length > 0)) return { ok: false, why: 'chordSymbols' }
  const marksApart = [chart.pedal, chart.spans, ...staves.map((staff) => staff.spans)]
  if (
    marksApart.some((marks) => marks && marks.length > 0) ||
    bars.some((bar) => Object.keys(bar).some((key) => !PLAIN_BAR.has(key)))
  )
    return { ok: false, why: 'marks' }
  const meter = chart.meter
  const ticks = beatsToTicks(beatsPerBar(meter))
  const marked = (each: { marks?: unknown; finger?: unknown; lyrics?: unknown }) =>
    each.marks !== undefined || each.finger !== undefined || each.lyrics !== undefined
  let upper: string | ExampleRefusal
  let lower: string | ExampleRefusal | undefined
  let clef = block.clef
  if (staves.length > 1) return { ok: false, why: 'staves' }
  const [staff] = staves
  if (staff) {
    upper = lineText(
      staff.notes.map((each) => ({ ...each, marked: marked(each) })),
      meter,
    )
    clef = staff.clef === 'bass' ? 'bass' : 'treble'
  } else {
    const hand = (side: 'rh' | 'lh') =>
      bars.flatMap((bar, at) =>
        (bar.hands?.[side] ?? []).map((each) => ({
          ...each,
          startTick: each.startTick + at * ticks,
          marked: marked(each),
        })),
      )
    upper = lineText(hand('rh'), meter)
    lower = lineText(hand('lh'), meter)
  }
  for (const line of [upper, lower]) {
    if (line === 'marks' || line === 'chords' || line === 'rhythm') return { ok: false, why: line }
  }
  const line = upper || lower
  if (!line) return { ok: false, why: 'empty' }
  if (lower !== undefined) clef = upper ? 'treble' : 'bass'
  const { bass: _bass, key: _key, meter: _meter, ...rest } = block
  const sameKey = keyText(chart.key) === keyText(C_MAJOR)
  return {
    ok: true,
    block: {
      ...rest,
      clef,
      notes: line,
      ...(upper && lower ? { bass: lower } : {}),
      ...(meter === '4/4' ? {} : { meter }),
      ...(sameKey ? {} : { key: chart.key }),
    },
  }
}

export const notesBlocks = (lesson: Lesson): NotesBlock[] =>
  lesson.sections.flatMap((section) =>
    section.blocks.filter((each): each is NotesBlock => each.kind === 'notes'),
  )

export function withNotesBlock(lesson: Lesson, at: number, block: NotesBlock): Lesson {
  let seen = -1
  let found = false
  const sections = lesson.sections.map((section) => ({
    ...section,
    blocks: section.blocks.map((each) => {
      if (each.kind !== 'notes') return each
      seen += 1
      if (seen !== at) return each
      found = true
      return block
    }),
  }))
  return found ? { ...lesson, sections } : lesson
}
