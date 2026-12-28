import { describe, expect, it } from 'vitest'
import type { Lesson, LessonBlock } from '@/entities/lesson'
import { courseOpenings } from './course-openings'

const text = (en: string) => ({ en, ru: en })
const lesson = (...blocks: LessonBlock[]): Lesson => ({
  id: 'one',
  title: text('One'),
  summary: text('One'),
  sections: [{ heading: text('One'), blocks }],
})
const notes = (line: string): LessonBlock => ({ kind: 'notes', clef: 'treble', notes: line })
const drawn = (...courses: Lesson[][]) => {
  const openings = courseOpenings(courses.map((lessons, at) => ({ id: `${at}`, lessons })))
  return courses.map((_, at) => openings.get(`${at}`))
}
const keys = (score: ReturnType<typeof drawn>[number]) =>
  score?.measures.flatMap((bar) =>
    score.staves.flatMap((staff) =>
      (bar.staves[staff] ?? []).flatMap(({ events }) =>
        events.flatMap((event) =>
          event.kind === 'notes' ? [event.notes.map(({ midi }) => midi)] : [],
        ),
      ),
    ),
  )

describe('the music a course is drawn with', () => {
  it('passes over a single note and gives two courses that begin alike different music', () => {
    const scale = notes('C4 D4 E4 F4')
    const tune = notes('E4 D4 C4 C4')
    const [first, second, third] = drawn(
      [lesson(notes('C4/1')), lesson(scale)],
      [lesson(scale), lesson(tune)],
      [lesson(scale)],
    )
    expect(keys(first)).toEqual([[60], [62], [64], [65]])
    expect(keys(second)).toEqual([[64], [62], [60], [60]])
    expect(keys(third)).toEqual(keys(first))
  })

  it('writes a row of chords on the staff, never under middle C', () => {
    const [opening] = drawn([lesson({ kind: 'chords', symbols: ['C', 'F', 'C', 'G'] })])
    expect(Math.min(...(keys(opening)?.flat() ?? []))).toBeGreaterThanOrEqual(60)
  })

  it('has nothing to draw for a course with no music yet', () => {
    expect(drawn([lesson()])).toEqual([null])
  })
})
