import { describe, expect, it } from 'vitest'
import { parseLesson } from '@/entities/lesson'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parseTemplate, parseTemplateDraft, templateRecord } from './template'

const text = (en: string, ru = en) => ({ en, ru })

const template = (fields: object = {}) => ({
  id: 'two-weeks',
  title: text('Two weeks', 'Две недели'),
  line: text('A lesson a day', 'Урок в день'),
  look: { picture: 'piano', paint: 'yellow' },
  lessons: ['day-1', 'day-2'],
  ...fields,
})

describe('parseTemplate', () => {
  const templates = SNAPSHOT_FIXTURE.filter(({ kind }) => kind === 'template')

  it.each(templates.map(({ id, body }) => [id, body] as const))(
    'reads the template row %s as it is written',
    (id, row) => {
      expect(parseTemplate(id, row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) => {
      const [template, lesson] = id.split('/')
      return kind === 'lesson' && lesson && templates.some((each) => each.id === template)
        ? [[id, lesson, body] as const]
        : []
    }),
  )('reads the template lesson row %s as it is written', (_, id, row) => {
    expect(parseLesson(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it('names its lessons by id', () => {
    const lesson = (id: string) => ({ id, title: text(id), summary: text(id), sections: [] })
    const parsed = parseTemplate('two-weeks', template())
    expect(
      parsed.ok &&
        templateRecord({ ...parsed.value, lessons: parsed.value.lessons.map(lesson) }).lessons,
    ).toStrictEqual(['day-1', 'day-2'])
  })

  it.each([
    ['another template', 'id', template({ id: 'one-week' })],
    [
      'a picture of no known kind',
      'look.picture',
      template({ look: { picture: 'moon', paint: 'yellow' } }),
    ],
    [
      'a paint of no known kind',
      'look.paint',
      template({ look: { picture: 'piano', paint: 'gold' } }),
    ],
    ['a lesson with no id', 'lessons.1', template({ lessons: ['day-1', ''] })],
    ['lessons written out in place', 'lessons.0', template({ lessons: [{ id: 'day-1' }] })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseTemplate('two-weeks', row)).toMatchObject({ ok: false, field })
    expect(parseTemplateDraft('two-weeks', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft still to be translated, and refuses it for publishing', () => {
    const draft = template({ line: { en: 'A lesson a day', ru: '' } })
    expect(parseTemplateDraft('two-weeks', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseTemplate('two-weeks', draft)).toMatchObject({ ok: false, field: 'line.ru' })
  })
})
