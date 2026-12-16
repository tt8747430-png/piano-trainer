import { describe, expect, it } from 'vitest'
import { contentJsonSchemas } from './content-json-schemas'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { contentProblems, danglingLinks, parseContentRow, type ContentRow } from './content-rows'

const text = (en: string, ru = en) => ({ en, ru })

const linking = (target: object): ContentRow => ({
  kind: 'lesson',
  id: 'links',
  body: {
    id: 'links',
    title: text('Links'),
    summary: text('Links'),
    sections: [
      {
        heading: text('Links'),
        blocks: [{ kind: 'link', title: text('Go'), target }],
      },
    ],
  },
})

describe('the test snapshot', () => {
  it('has every row read and every link landing', () => {
    expect(contentProblems(SNAPSHOT_FIXTURE)).toStrictEqual([])
  })
})

describe('parseContentRow', () => {
  it.each([
    ['piece', { id: 'other', kind: 'listing' }],
    ['lesson', { id: 'x' }],
    ['course', { id: 'x' }],
    ['journey', { id: 'x' }],
    ['catalog', { courses: 'all' }],
    ['progression', { id: 'x' }],
  ] as const)('refuses a broken %s row', (kind, body) => {
    expect(parseContentRow({ kind, id: 'x', body }).ok).toBe(false)
  })

  it('reads a lesson in a course by its own id', () => {
    const row = linking({ opens: 'chords', chord: 'C' })
    expect(parseContentRow({ ...row, id: 'course/links' }).ok).toBe(true)
  })
})

describe('danglingLinks', () => {
  it('names each link that lands nowhere', () => {
    const rows: ContentRow[] = [
      linking({ opens: 'lesson', lesson: 'gone' }),
      {
        kind: 'journey',
        id: 'first',
        body: {
          id: 'first',
          stage: 'beginner',
          title: text('First'),
          goal: text('Play'),
          chapters: [
            {
              id: 'one',
              title: text('One'),
              steps: [
                { kind: 'lesson', lessonId: 'links' },
                { kind: 'lesson', lessonId: 'lost' },
              ],
            },
          ],
        },
      },
      { kind: 'catalog', id: 'courses', body: { courses: ['nowhere'] } },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      {
        kind: 'lesson',
        id: 'links',
        field: 'sections.0.blocks.0.target.lesson',
        to: 'lesson gone',
      },
      { kind: 'journey', id: 'first', field: 'chapters.0.steps.1.lessonId', to: 'lesson lost' },
      { kind: 'catalog', id: 'courses', field: 'courses.0', to: 'course nowhere' },
    ])
  })

  it('finds a course lesson under its course', () => {
    const rows: ContentRow[] = [
      { ...linking({ opens: 'chords', chord: 'C' }), id: 'basics/links' },
      {
        kind: 'course',
        id: 'basics',
        body: { id: 'basics', title: text('Basics'), summary: text('Start'), lessons: ['links'] },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([])
  })
})

describe('contentJsonSchemas', () => {
  it('writes a closed JSON Schema for every kind', () => {
    const schemas = contentJsonSchemas()
    expect(schemas.map(({ kind }) => kind)).toStrictEqual([
      'piece',
      'lesson',
      'course',
      'journey',
      'catalog',
      'progression',
    ])
    const lesson = schemas.find(({ kind }) => kind === 'lesson')?.schema
    expect(lesson).toMatchObject({
      type: 'object',
      required: ['id', 'title', 'summary', 'sections'],
      additionalProperties: false,
    })
  })
})
