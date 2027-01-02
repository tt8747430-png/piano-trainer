import { describe, expect, it } from 'vitest'
import type { LessonBlock } from '@/entities/lesson'
import { compileText, contentSources } from './text-kinds'
import {
  COURSE_ROW as COURSE,
  editedLesson,
  LESSON as LESSON_READ,
  LESSON_ROW as LESSON,
  ROWS,
} from '../testing/rows'

const BLOCK_KINDS = Object.keys({
  text: true,
  subheading: true,
  steps: true,
  bullets: true,
  table: true,
  note: true,
  chords: true,
  grid: true,
  scale: true,
  interval: true,
  notes: true,
  voicings: true,
  pattern: true,
  progression: true,
  variants: true,
  question: true,
  link: true,
  image: true,
} satisfies Record<LessonBlock['kind'], true>)

describe('contentSources', () => {
  const { sources, refused } = contentSources(ROWS)

  it('keeps the lesson and the course, refusing neither', () => {
    expect(refused).toStrictEqual([])
    expect(sources.map(({ kind, id }) => `${kind} ${id}`)).toStrictEqual([
      `lesson ${LESSON.id}`,
      `course ${COURSE.id}`,
    ])
  })

  it('has a fixture lesson with every block kind', () => {
    const kinds = new Set(LESSON.body.sections?.flatMap(({ blocks }) => blocks.map((b) => b.kind)))
    expect([...kinds].sort()).toStrictEqual(BLOCK_KINDS.sort())
  })

  it.each(sources.map((each) => [`${each.kind} ${each.id}`, each] as const))(
    'compiles the written %s back to exactly its row',
    (_, { kind, source, catalog, body }) => {
      expect(compileText(kind, source, { ru: catalog })).toStrictEqual({ ok: true, value: body })
    },
  )

  it('carries bold, italic, links and chords in a line through the source and back', () => {
    const body = editedLesson(
      'Play **the *root* C** low, as in [Triads](/lessons/triads), 2 \\* 4.',
    )
    const read = contentSources([{ kind: 'lesson', id: 'every-block', body }])
    expect(read.refused).toStrictEqual([])
    const [written] = read.sources
    expect(written?.source).toContain('[Triads](/lessons/triads)')
    expect(
      compileText('lesson', written?.source ?? '', { ru: written?.catalog ?? {} }),
    ).toStrictEqual({
      ok: true,
      value: body,
    })
  })

  it.each([
    ['a bold sign inside a word', 'Play C**♯**m and **-**C.'],
    ['bold ending on a sign before a letter', 'x**–F4**x'],
    ['italic inside bold inside a word', 'major*C♯m7***^♯**m'],
    ['a letter between two bold signs', '**♯**x**♭**'],
    ['an exclamation mark before a link', 'Listen![Triads](/lessons/triads)'],
  ])('carries %s through the source and back', (_, line) => {
    const read = contentSources([{ kind: 'lesson', id: 'every-block', body: editedLesson(line) }])
    expect(read.refused).toStrictEqual([])
  })

  it.each(['Am7', 'C4'])('carries a text that is only %s through the source and back', (word) => {
    const [section, ...sections] = LESSON_READ.sections
    const text = { en: word, ru: word }
    const added: LessonBlock[] = [
      { kind: 'text', text },
      { kind: 'bullets', bullets: [text] },
      { kind: 'table', rows: [[text, text]] },
    ]
    const body = {
      ...LESSON_READ,
      sections: [{ ...section, blocks: [...(section?.blocks ?? []), ...added] }, ...sections],
    }
    const read = contentSources([{ kind: 'lesson', id: 'every-block', body }])
    expect(read.refused).toStrictEqual([])
  })

  it('refuses a lesson with an example nobody can read, naming it', () => {
    const source = `${sources[0]?.source}\n{% progression numerals="I IX V" key="C" /%}\n`
    const read = compileText('lesson', source, { ru: {} })
    expect(read.ok ? '' : read.problem).toContain('I IX V')
  })

  it('writes Russian into the catalog, not the source', () => {
    const lesson = sources[0]
    expect(lesson?.source).not.toMatch(/[а-яё]/i)
    expect(Object.values(lesson?.catalog ?? {}).some(({ tgt }) => /[а-яё]/i.test(tgt))).toBe(true)
  })

  it('refuses a row whose source compiles back otherwise, naming where it parts', () => {
    const body = editedLesson('Spaces after.  ')
    const read = contentSources([{ kind: 'lesson', id: 'every-block', body }])
    expect(read.sources).toStrictEqual([])
    expect(read.refused).toMatchObject([{ kind: 'lesson', id: 'every-block' }])
    expect(read.refused[0]?.problem).toMatch(
      /^compiles back otherwise at body\.sections\[0\]\.blocks\[0\]\.text\.en:/,
    )
  })

  it('refuses a row it cannot read, naming the field', () => {
    const read = contentSources([
      { kind: 'lesson', id: 'every-block', body: { id: 'every-block' } },
    ])
    expect(read.sources).toStrictEqual([])
    expect(read.refused[0]?.problem).toMatch(/^not read at /)
  })

  it('reads only the kinds asked for', () => {
    expect(contentSources(ROWS, ['course']).sources.map(({ kind }) => kind)).toStrictEqual([
      'course',
    ])
  })
})
