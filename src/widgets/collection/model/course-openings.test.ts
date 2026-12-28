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
const notes = (line: string, clef: 'treble' | 'bass' = 'treble'): LessonBlock => ({
  kind: 'notes',
  clef,
  notes: line,
})
const drawn = (...courses: Lesson[][]) => {
  const openings = courseOpenings(courses.map((lessons, at) => ({ id: `${at}`, lessons })))
  return courses.map((_, at) => openings.get(`${at}`))
}
const steps = (opening: ReturnType<typeof drawn>[number]) =>
  opening?.onsets.map(({ heads }) => heads.map(({ step }) => step))

describe('the music a course is drawn with', () => {
  it.each([
    ['treble', 'B4 C5 A4 E♭4', [[0], [1], [-1], [-4]]],
    ['bass', 'D3 E3 C3 G2', [[0], [1], [-1], [-4]]],
  ] as const)('counts steps from the middle line of a %s staff', (clef, line, expected) => {
    const [opening] = drawn([lesson(notes(line, clef))])
    expect(opening?.clef).toBe(clef)
    expect(steps(opening)).toEqual(expected)
  })

  it('keeps the written values, the bars and the beams of eighths', () => {
    const [opening] = drawn([lesson(notes('C4/8 D4/8 E4/8 F4/8 G4/8 G4/8 A4/4 C4/2.'))])
    expect(opening?.onsets.map(({ quarters, bar, beam }) => [quarters, bar, beam])).toEqual([
      [0.5, 0, 0],
      [0.5, 0, 0],
      [0.5, 0, 0],
      [0.5, 0, 0],
      [0.5, 0, 1],
      [0.5, 0, 1],
      [1, 0, 1],
      [3, 1, 0],
    ])
  })

  it('passes over a single note and gives two courses that begin alike different music', () => {
    const scale = notes('C4 D4 E4 F4')
    const tune = notes('E4 D4 C4 C4')
    const [first, second, third] = drawn(
      [lesson(notes('C4/1')), lesson(scale)],
      [lesson(scale), lesson(tune)],
      [lesson(scale)],
    )
    expect(steps(first)).toEqual([[-6], [-5], [-4], [-3]])
    expect(steps(second)).toEqual([[-4], [-5], [-6], [-6]])
    expect(steps(third)).toEqual(steps(first))
  })

  it('writes a row of chords on the staff, never under middle C', () => {
    const [opening] = drawn([lesson({ kind: 'chords', symbols: ['C', 'F', 'C', 'G'] })])
    expect(opening?.clef).toBe('treble')
    expect(Math.min(...(steps(opening)?.flat() ?? []))).toBeGreaterThanOrEqual(-6)
  })

  it('draws an empty staff for a course with no music yet', () => {
    expect(drawn([lesson()])[0]?.onsets).toEqual([])
  })
})
