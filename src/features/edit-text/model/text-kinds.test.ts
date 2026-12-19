import { describe, expect, it } from 'vitest'
import type { LessonBlock } from '@/entities/lesson'
import { compileText, contentSources } from './text-kinds'
import ROWS from './text-rows.fixture.json'

const [LESSON, COURSE] = ROWS

const BLOCK_KINDS = Object.keys({
  text: true,
  steps: true,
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
      `lesson ${LESSON?.id}`,
      `course ${COURSE?.id}`,
    ])
  })

  it('has a fixture lesson with every block kind', () => {
    const kinds = new Set(LESSON?.body.sections?.flatMap(({ blocks }) => blocks.map((b) => b.kind)))
    expect([...kinds].sort()).toStrictEqual(BLOCK_KINDS.sort())
  })

  it.each(sources.map((each) => [`${each.kind} ${each.id}`, each] as const))(
    'compiles the written %s back to exactly its row',
    (_, { kind, source, catalog, body }) => {
      expect(compileText(kind, source, { ru: catalog })).toStrictEqual({ ok: true, value: body })
    },
  )

  it('writes Russian into the catalog, not the source', () => {
    const lesson = sources[0]
    expect(lesson?.source).not.toMatch(/[а-яё]/i)
    expect(Object.values(lesson?.catalog ?? {}).some(({ tgt }) => /[а-яё]/i.test(tgt))).toBe(true)
  })

  it('refuses a row whose source compiles back otherwise, naming where it parts', () => {
    const body = structuredClone(LESSON?.body)
    const first = body?.sections[0]?.blocks[0]
    if (first?.kind !== 'text') throw new Error('The fixture starts with a text')
    first.text.en = `${first.text.en}  `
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
