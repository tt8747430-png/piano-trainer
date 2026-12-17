import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parseJourney, parseJourneyDraft } from './journey'
import { parseLesson, parseLessonDraft } from './lesson-schema'

const text = (en: string, ru = en) => ({ en, ru })

const lesson = (blocks: readonly unknown[], fields: object = {}) => ({
  id: 'chords',
  title: text('Chords', 'Аккорды'),
  summary: text('Three notes', 'Три ноты'),
  sections: [{ heading: text('First', 'Первый'), blocks }],
  ...fields,
})

const C = { letter: 'C', accidental: 0 }

describe('parseLesson', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'lesson' ? [[id, id.slice(id.lastIndexOf('/') + 1), body] as const] : [],
    ),
  )('reads the lesson row %s as it is written', (_, id, row) => {
    expect(parseLesson(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['a row that is not an object', 'chords', '', 'chords'],
    ['another lesson', 'chords', 'id', lesson([], { id: 'scales' })],
    ['a title with no Russian', 'chords', 'title.ru', lesson([], { title: { en: 'Chords' } })],
    ['an empty English title', 'chords', 'title.en', lesson([], { title: text(' ', 'Аккорды') })],
    ['a field no lesson has', 'chords', 'colour', lesson([], { colour: 'red' })],
    ['a block of no known kind', 'chords', 'sections.0.blocks.0.kind', lesson([{ kind: 'tune' }])],
    [
      'a scale of no known kind',
      'chords',
      'sections.0.blocks.0.scale',
      lesson([{ kind: 'scale', root: C, scale: 'heptatonic' }]),
    ],
    [
      'a note with no letter',
      'chords',
      'sections.0.blocks.0.root.letter',
      lesson([{ kind: 'interval', root: { letter: 'H', accidental: 0 }, interval: 'P5' }]),
    ],
    [
      'a link to an exercise with no id',
      'chords',
      'sections.0.blocks.0.target.exercise',
      lesson([
        { kind: 'link', title: text('Go', 'Иди'), target: { opens: 'exercise', exercise: '' } },
      ]),
    ],
    [
      'an answer both rising and falling',
      'chords',
      'sections.0.blocks.0.answer',
      lesson([
        {
          kind: 'question',
          ask: text('Which?', 'Какой?'),
          answer: { notes: ['C4'], rising: true, falling: true },
        },
      ]),
    ],
    [
      'a style with no border',
      'chords',
      'sections.0.blocks.0.style.border',
      lesson([
        {
          kind: 'grid',
          quality: 'maj',
          style: {
            radius: 2,
            shadow: 0,
            surface: 'sky',
            text: 'plain',
            padding: 'normal',
            layout: 'list',
          },
        },
      ]),
    ],
  ])('refuses %s, naming the field', (_, id, field, row) => {
    const parsed = parseLesson(id, row)
    expect(parsed.ok).toBe(false)
    expect(parsed.ok ? null : parsed.field).toBe(field)
  })

  it('takes a draft with untranslated text, and refuses it for publishing', () => {
    const draft = lesson([{ kind: 'text', text: text('Play', '') }])
    expect(parseLessonDraft('chords', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseLesson('chords', draft)).toMatchObject({
      ok: false,
      field: 'sections.0.blocks.0.text.ru',
    })
  })
})

describe('parseJourney', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'journey' ? [[id, body] as const] : [],
    ),
  )('reads the journey row %s as it is written', (id, row) => {
    expect(parseJourney(id, row)).toStrictEqual({ ok: true, value: row })
  })

  const journey = (steps: readonly unknown[]) => ({
    id: 'first',
    stage: 'beginner',
    title: text('First', 'Первый'),
    goal: text('Play', 'Играть'),
    chapters: [{ id: 'one', title: text('One', 'Один'), steps }],
  })

  it.each([
    [
      'a step of no known kind',
      'chapters.0.steps.0.kind',
      journey([{ kind: 'piece', pieceId: 'x' }]),
    ],
    [
      'a lesson step with no lesson',
      'chapters.0.steps.0.lessonId',
      journey([{ kind: 'lesson', lessonId: ' ' }]),
    ],
    ['a stage of no known kind', 'stage', { ...journey([]), stage: 'expert' }],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseJourney('first', row)).toMatchObject({ ok: false, field })
    expect(parseJourneyDraft('first', row)).toMatchObject({ ok: false, field })
  })
})
