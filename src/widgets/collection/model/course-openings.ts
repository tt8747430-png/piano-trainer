import {
  C_MAJOR,
  isCompound,
  letterIndex,
  midi,
  MIDDLE_C,
  TICKS_PER_BEAT,
  voiceLead,
  writtenOctave,
  type Key,
} from '@piano/music'
import type { TimedMusic, TimedNote } from '@piano/music/notation'
import type { Opening, OpeningOnset } from '@piano/ui/music'
import { type Course, useCourses } from '@/entities/course'
import { readProgression, type LessonBlock } from '@/entities/lesson'
import {
  chordsMusic,
  leadLine,
  progressionRow,
  scaleExample,
  symbolsRow,
  type RowChord,
} from '@/features/playback'
import { openingExample } from '@/shared/api/content'
import { voicingsMusic } from '@/shared/lib/schedule'

const LEAST_NOTES = 4
const TOLD_APART_BY = 4
const NOTHING_WRITTEN: Opening = { clef: 'treble', onsets: [] }
const MIDDLE_LINE = { treble: 4 * 7 + 6, bass: 3 * 7 + 1 } as const

const rowMusic = (row: readonly RowChord[], key?: Key): TimedMusic => {
  const keys = voiceLead(row.map(({ chord }) => chord))
  const lifted = Math.max(0, Math.ceil((MIDDLE_C - Math.min(...keys.flat())) / 12)) * 12
  return chordsMusic(
    row.map(({ chord }, at) => ({
      chord,
      symbol: '',
      keys: (keys[at] ?? []).map((key) => midi(key + lifted)),
    })),
    { symbols: false, ...(key ? { key } : {}) },
  )
}

const rightHand = (music: TimedMusic): TimedMusic => ({
  ...music,
  notes: music.notes.filter(({ hand }) => hand === 'rh'),
})

function blockMusic(block: LessonBlock): TimedMusic | null {
  switch (block.kind) {
    case 'notes':
      return leadLine({
        notes: block.notes,
        bass: block.bass,
        clef: block.clef,
        meter: block.meter ?? '4/4',
        key: block.key ?? C_MAJOR,
      })
    case 'scale':
      return scaleExample(block.root, block.scale).music
    case 'chords':
      return rowMusic(symbolsRow(block.symbols))
    case 'progression': {
      const { numerals, key, size } = readProgression(block)
      return rowMusic(progressionRow(numerals, key, size), key)
    }
    case 'voicings':
      return rightHand(voicingsMusic(block.voicings, block.key))
    default:
      return null
  }
}

export function openingOf(music: TimedMusic): Opening {
  const clef = music.notes.every(({ hand }) => hand === 'lh') ? 'bass' : 'treble'
  const compound = isCompound(music.meter)
  const quarter = compound ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT
  const beamed = compound ? TICKS_PER_BEAT : 2 * quarter
  const headOf = ({ midi: key, spelled }: TimedNote) => ({
    step: writtenOctave(key, spelled) * 7 + letterIndex(spelled.letter) - MIDDLE_LINE[clef],
    accidental: spelled.accidental,
  })
  const onsets = new Map<number, OpeningOnset>()
  for (const note of music.notes.toSorted((a, b) => a.startTick - b.startTick)) {
    const { startTick } = note
    const bar = music.bars.findLastIndex((each) => each.startTick <= startTick)
    const intoBar = startTick - (music.bars[bar]?.startTick ?? 0)
    const before = onsets.get(startTick)
    onsets.set(startTick, {
      heads: [...(before?.heads ?? []), headOf(note)],
      quarters: before?.quarters ?? note.durationTicks / quarter,
      bar,
      beam: Math.floor(intoBar / beamed),
    })
  }
  return { clef, onsets: [...onsets.values()] }
}

const shape = ({ clef, onsets }: Opening) =>
  JSON.stringify([clef, onsets.slice(0, TOLD_APART_BY).map(({ heads }) => heads)])

function* openingsIn(course: Pick<Course, 'lessons'>): Generator<Opening> {
  for (const { sections } of course.lessons) {
    const example = openingExample(sections)
    const music = example ? blockMusic(example) : null
    if (music && music.notes.length >= LEAST_NOTES) yield openingOf(music)
  }
}

export function courseOpenings(
  courses: readonly Pick<Course, 'id' | 'lessons'>[],
): ReadonlyMap<string, Opening> {
  const taken = new Set<string>()
  return new Map(
    courses.map((course) => {
      let first: Opening | undefined
      for (const opening of openingsIn(course)) {
        first ??= opening
        if (taken.has(shape(opening))) continue
        taken.add(shape(opening))
        return [course.id, opening]
      }
      return [course.id, first ?? NOTHING_WRITTEN]
    }),
  )
}

const drawn = new WeakMap<readonly Course[], ReadonlyMap<string, Opening>>()

export function useCourseOpening(id: string): Opening {
  const courses = useCourses()
  const openings = drawn.get(courses) ?? courseOpenings(courses)
  drawn.set(courses, openings)
  return openings.get(id) ?? NOTHING_WRITTEN
}
