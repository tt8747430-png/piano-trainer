import { bothHands, C_MAJOR, midi, MIDDLE_C, voiceProgression, type Key } from '@piano/music'
import { notate, type Score, type TimedMusic } from '@piano/music/notation'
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

const rowMusic = (row: readonly RowChord[], key?: Key): TimedMusic => {
  const keys = voiceProgression(row.map(({ chord }) => chord)).map(bothHands)
  const lifted = Math.max(0, Math.ceil((MIDDLE_C - Math.min(...keys.flat())) / 12)) * 12
  return chordsMusic(
    row.map(({ chord }, at) => ({
      chord,
      symbol: '',
      hands: { lh: [], rh: (keys[at] ?? []).map((key) => midi(key + lifted)) },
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

function beginning({ notes }: TimedMusic): string {
  const starts = [...new Set(notes.map(({ startTick }) => startTick))]
    .toSorted((a, b) => a - b)
    .slice(0, TOLD_APART_BY)
  return starts
    .map((start) => notes.filter(({ startTick }) => startTick === start).map(({ midi }) => midi))
    .join(' ')
}

function* musicIn(course: Pick<Course, 'lessons'>): Generator<TimedMusic> {
  for (const { sections } of course.lessons) {
    const example = openingExample(sections)
    const music = example ? blockMusic(example) : null
    if (music && music.notes.length >= LEAST_NOTES) yield music
  }
}

function untaken(course: Pick<Course, 'lessons'>, taken: Set<string>): TimedMusic | undefined {
  let first: TimedMusic | undefined
  for (const music of musicIn(course)) {
    first ??= music
    const begins = beginning(music)
    if (taken.has(begins)) continue
    taken.add(begins)
    return music
  }
  return first
}

export function courseOpenings(
  courses: readonly Pick<Course, 'id' | 'lessons'>[],
): ReadonlyMap<string, Score | null> {
  const taken = new Set<string>()
  return new Map(
    courses.map((course) => {
      const music = untaken(course, taken)
      return [course.id, music ? notate({ ...music, plain: true }) : null]
    }),
  )
}

const drawn = new WeakMap<readonly Course[], ReadonlyMap<string, Score | null>>()

export function useCourseOpening(id: string): Score | null {
  const courses = useCourses()
  const openings = drawn.get(courses) ?? courseOpenings(courses)
  drawn.set(courses, openings)
  return openings.get(id) ?? null
}
