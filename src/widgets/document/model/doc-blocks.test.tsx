import { Editor } from '@tiptap/core'
import { expect, it } from 'vitest'
import { blankLesson, type LessonBlock } from '@/entities/lesson'
import { turnBlockInto, type TurnInto } from './doc-blocks'
import { fromEditorJson, toEditorJson } from './doc-json'
import { docExtensions } from './doc-schema'
import { docToLesson, lessonToDoc } from './lesson-doc'

const both = (en: string) => ({ en, ru: `ru ${en}` })

function turned(block: LessonBlock, ...into: readonly TurnInto[]) {
  const lesson = {
    ...blankLesson('x'),
    title: { en: 'A lesson', ru: '' },
    sections: [{ heading: both('First'), blocks: [block] }],
  }
  const editor = new Editor({
    element: null,
    extensions: docExtensions(),
    content: toEditorJson(lessonToDoc(lesson, 'en')),
  })
  let state = editor.state
  for (const each of into) {
    const tr = turnBlockInto(state, 3, each)
    if (!tr) throw new Error(`The block turns into ${each}`)
    state = state.apply(tr)
  }
  editor.destroy()
  return docToLesson(fromEditorJson(state.doc.toJSON()), lesson, 'en').sections[0]?.blocks
}

it('keeps bold, italic and the other language when a line becomes a list, a note and a line again', () => {
  const text = both('Play the **root** and the *5th*')
  expect(turned({ kind: 'text', text }, 'bullets')).toEqual([{ kind: 'bullets', bullets: [text] }])
  expect(turned({ kind: 'text', text }, 'steps', 'note')).toEqual([{ kind: 'note', text }])
  expect(turned({ kind: 'text', text }, 'bullets', 'steps', 'text')).toEqual([
    { kind: 'text', text },
  ])
})

it('turns a subheading into text and back', () => {
  const text = both('In a chord')
  expect(turned({ kind: 'text', text }, 'subheading')).toEqual([{ kind: 'subheading', text }])
  expect(turned({ kind: 'subheading', text }, 'text')).toEqual([{ kind: 'text', text }])
})

it('keeps the other language when a line with a bold opening, or a list, becomes one block', () => {
  const lead = { en: 'Root', ru: 'Основной тон' }
  const text = { en: 'the lowest note', ru: 'самый *низкий* звук' }
  expect(turned({ kind: 'text', lead, text }, 'note')).toEqual([
    {
      kind: 'note',
      text: { en: '**Root** the lowest note', ru: '**Основной тон** самый *низкий* звук' },
    },
  ])
  const steps = [both('Play C'), both('Play *G*')]
  expect(turned({ kind: 'steps', steps }, 'note')).toEqual([
    { kind: 'note', text: { en: 'Play C Play *G*', ru: 'ru Play C ru Play *G*' } },
  ])
})

it('leaves no marks in a subheading, and no marks are read into its plain words', () => {
  expect(turned({ kind: 'text', text: both('The **root**') }, 'subheading')).toEqual([
    { kind: 'subheading', text: both('The root') },
  ])
  expect(turned({ kind: 'subheading', text: both('One *or* two') }, 'text')).toEqual([
    { kind: 'text', text: both('One \\*or\\* two') },
  ])
})
