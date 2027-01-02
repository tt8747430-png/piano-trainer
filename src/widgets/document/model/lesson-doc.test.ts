import { describe, expect, it } from 'vitest'
import { blankLesson, hasAbout, type Lesson, type LessonBlock } from '@/entities/lesson'
import {
  aboutToDoc,
  docToAbout,
  docToLesson,
  inBothLanguages,
  lessonToDoc,
  type DocNode,
} from './lesson-doc'

const both = (en: string) => ({ en, ru: 'По-русски' })
const lesson = (...blocks: LessonBlock[]): Lesson => ({
  ...blankLesson('x'),
  title: { en: 'A lesson', ru: '' },
  sections: [{ heading: both('First'), blocks }],
})
const kept = (each: Lesson) => docToLesson(lessonToDoc(each, 'en'), each, 'en')

describe('a lesson as an editor’s document', () => {
  it('keeps bold, italic and links wherever they stand', () => {
    const marked = lesson(
      { kind: 'text', text: both('Play **the *root*** low, as in [Triads](/lessons/triads).') },
      { kind: 'text', lead: both('A triad'), text: both('has *three* notes.') },
      { kind: 'steps', steps: [both('Find **C**.'), both('Add E and G.')] },
      { kind: 'subheading', text: both('In a chord') },
      { kind: 'bullets', bullets: [both('*Low* notes'), both('High notes')] },
      { kind: 'note', text: both('Count 1 \\* 2.') },
    )
    expect(kept(marked)).toEqual(marked)
  })

  it('drops a paragraph once it is emptied in both languages, and keeps one still written in the other', () => {
    const emptied = (text: LessonBlock) => {
      const was = lesson(text, { kind: 'note', text: both('Slowly.') })
      const doc = lessonToDoc(was, 'en')
      const empty: DocNode = {
        ...doc,
        content: doc.content?.map((node) =>
          node.type === 'paragraph' ? { ...node, content: [] } : node,
        ),
      }
      return docToLesson(empty, was, 'en').sections[0]?.blocks
    }
    expect(
      emptied({ kind: 'text', text: { en: 'Gone', ru: '' } })?.map(({ kind }) => kind),
    ).toEqual(['note'])
    expect(emptied({ kind: 'text', text: both('Gone') })?.map(({ kind }) => kind)).toEqual([
      'text',
      'note',
    ])
  })

  it('reads a bold beginning as the lead, and a bold word later as bold', () => {
    const doc: DocNode = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Octave', marks: [{ type: 'bold' }] },
            { type: 'text', text: ' means ' },
            { type: 'text', text: 'eight', marks: [{ type: 'bold' }] },
            { type: 'text', text: ' notes.' },
          ],
        },
      ],
    }
    expect(docToLesson(doc, lesson(), 'en').sections[0]?.blocks).toEqual([
      {
        kind: 'text',
        lead: { en: 'Octave', ru: '' },
        text: { en: 'means **eight** notes.', ru: '' },
      },
    ])
  })
})

it('keeps a bold opening of one language, or a line that is all bold, as bold words', () => {
  const texts = [
    { en: '**Octave** means eight.', ru: 'Октава — это восемь.' },
    { en: '**All of it**', ru: '**Всё**' },
  ]
  const written = lesson(...texts.map((text) => ({ kind: 'text', text }) as const))
  expect(kept(written)).toEqual(written)
})

it('joins two conclusions of a section, and trims the spaces around every text', () => {
  const was = lesson(
    { kind: 'text', text: both(' Play. ') },
    { kind: 'question', ask: both('Play C. '), answer: { chord: 'C' } },
  )
  const doc = lessonToDoc(was, 'en')
  const said = (en: string, ru: string): DocNode => ({
    type: 'takeaway',
    attrs: { text: { en: '', ru } },
    content: [{ type: 'text', text: en }],
  })
  const twice = {
    ...doc,
    content: [...(doc.content ?? []), said('One.', 'Раз.'), said('Two.', 'Два.')],
  }
  expect(docToLesson(twice, was, 'en').sections[0]).toEqual({
    heading: both('First'),
    blocks: [
      { kind: 'text', text: both('Play.') },
      { kind: 'question', ask: both('Play C.'), answer: { chord: 'C' } },
    ],
    takeaway: { en: 'One. Two.', ru: 'Раз. Два.' },
  })
})

it('writes an own lesson in both languages, its questions, tables and links too', () => {
  const only = (en: string) => ({ en, ru: '' })
  const same = (en: string) => ({ en, ru: en })
  const blocks = (text: typeof only): LessonBlock[] => [
    { kind: 'question', ask: text('Play C.'), answer: { chord: 'C' } },
    { kind: 'table', rows: [[text('Note'), text('Key')]] },
    { kind: 'link', title: text('See C'), target: { opens: 'chords', chord: 'C' } },
  ]
  expect(inBothLanguages(lesson(...blocks(only)), 'en').sections[0]?.blocks).toEqual(blocks(same))
})

it('counts an empty line as nothing written', () => {
  expect(hasAbout(docToAbout(aboutToDoc([], 'en'), 'en'))).toBe(false)
})

it('counts a takeaway alone as something written', () => {
  const blank = { en: '', ru: '' }
  const takeaway = { en: 'Play slowly.', ru: 'Играйте медленно.' }
  expect(hasAbout([{ heading: blank, blocks: [], takeaway }])).toBe(true)
})
