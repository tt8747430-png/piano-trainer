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
  type PieceStaff,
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
import type { ChartBar, PlacedNote } from '@piano/music/arrangement'
import { NOTE_LINE_METERS, noteLine, type NoteLineMeter } from '@/shared/lib/schedule'
import { isOneOf } from '@piano/ui/lib'

export type NotesBlock = Extract<LessonBlock, { kind: 'notes' }>

const isLineMeter = isOneOf(NOTE_LINE_METERS)

const EXAMPLE_TEMPO = 72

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
    tempo: EXAMPLE_TEMPO,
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

type LeftOut = 'marks' | 'chordSymbols' | 'clef' | 'notesOnly'
type Unwritable = 'chords' | 'staves' | 'rhythm' | 'timeSignature' | 'empty'
export type ExampleRefusal = LeftOut | Unwritable

export interface KeptExample {
  readonly block: NotesBlock | null
  readonly refused: ExampleRefusal | null
}

const nothingKept = (refused: Unwritable): KeptExample => ({ block: null, refused })

const PLAIN_BAR: ReadonlySet<string> = new Set<keyof ChartBar>([
  'chords',
  'beats',
  'beatsBeforeChords',
  'hands',
])

const PLAIN_NOTE: ReadonlySet<string> = new Set<keyof PlacedNote>([
  'midi',
  'spelled',
  'startTick',
  'durationTicks',
])

const PLAIN_MUSIC: ReadonlySet<string> = new Set<keyof PieceMusic>([
  'key',
  'meter',
  'pattern',
  'lines',
  'staves',
  'leadSheet',
  'hands',
])

const PLAIN_STAFF: ReadonlySet<string> = new Set<keyof PieceStaff>(['clef', 'notes', 'spans'])

const carriesMore = (each: object, plain: ReadonlySet<string>): boolean =>
  Object.entries(each).some(([key, value]) => value !== undefined && !plain.has(key))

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
  notes: readonly LineNote[],
  meter: NoteLineMeter,
): { readonly text: string } | { readonly refused: Unwritable } {
  const perQuarter = beatIsDotted(meter) ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT
  const sorted = [...notes].sort((a, b) => a.startTick - b.startTick)
  const tokens: string[] = []
  let running: Tick = 0
  for (const each of sorted) {
    if (each.startTick < running) return { refused: 'chords' }
    if (each.startTick > running) {
      const rests = valuesOf(each.startTick - running, perQuarter)
      if (!rests) return { refused: 'rhythm' }
      tokens.push(...rests.map((value) => token('r', value)))
    }
    const parts = valuesOf(each.durationTicks, perQuarter)
    if (!parts) return { refused: 'rhythm' }
    const name = writtenName(each.midi, each.spelled)
    tokens.push(
      ...parts.map((value, at) => `${token(name, value)}${at < parts.length - 1 ? '~' : ''}`),
    )
    running = each.startTick + each.durationTicks
  }
  return { text: tokens.join(' ') }
}

function leftOut(
  music: PieceMusic,
  { chart, staves }: ReturnType<typeof readMusic>,
  bars: readonly ChartBar[],
  notes: readonly PlacedNote[],
): LeftOut | null {
  if (bars.some((bar) => bar.chords.length > 0)) return 'chordSymbols'
  const marksApart = [chart.pedal, chart.spans, ...staves.map((staff) => staff.spans)]
  if (
    marksApart.some((marks) => marks && marks.length > 0) ||
    bars.some((bar) => carriesMore(bar, PLAIN_BAR)) ||
    notes.some((note) => carriesMore(note, PLAIN_NOTE))
  )
    return 'marks'
  if (staves.some(({ clef }) => clef !== 'treble' && clef !== 'bass')) return 'clef'
  const { tempo, ...rest } = music
  return tempo !== EXAMPLE_TEMPO ||
    carriesMore(rest, PLAIN_MUSIC) ||
    (music.staves ?? []).some((staff) => carriesMore(staff, PLAIN_STAFF))
    ? 'notesOnly'
    : null
}

export function exampleBlock(music: PieceMusic, block: NotesBlock): KeptExample {
  const read = readMusic(music)
  const { chart, staves } = read
  const { meter } = chart
  const bars = chart.sections.flatMap((section) => section.systems.flat())
  if (!isLineMeter(meter) || bars.some((bar) => bar.keyChange || bar.meterChange))
    return nothingKept('timeSignature')
  const [staff] = staves
  if (staves.length > 1 || (staff && music.leadSheet !== true)) return nothingKept('staves')
  const ticks = beatsToTicks(beatsPerBar(meter))
  const hand = (side: 'rh' | 'lh') =>
    bars.flatMap((bar, at) =>
      (bar.hands?.[side] ?? []).map((each) => ({
        ...each,
        startTick: each.startTick + at * ticks,
      })),
    )
  const upperNotes = staff ? staff.notes : hand('rh')
  const lowerNotes = staff ? [] : hand('lh')
  const upper = lineText(upperNotes, meter)
  if ('refused' in upper) return nothingKept(upper.refused)
  const lower = lineText(lowerNotes, meter)
  if ('refused' in lower) return nothingKept(lower.refused)
  const line = upper.text || lower.text
  if (!line) return nothingKept('empty')
  const bassClef = staff ? staff.clef === 'bass' : !upper.text
  const { bass: _bass, key: _key, meter: _meter, ...rest } = block
  const sameKey = keyText(chart.key) === keyText(C_MAJOR)
  return {
    block: {
      ...rest,
      clef: bassClef ? 'bass' : 'treble',
      notes: line,
      ...(upper.text && lower.text ? { bass: lower.text } : {}),
      ...(meter === '4/4' ? {} : { meter }),
      ...(sameKey ? {} : { key: chart.key }),
    },
    refused: leftOut(music, read, bars, [...upperNotes, ...lowerNotes]),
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
