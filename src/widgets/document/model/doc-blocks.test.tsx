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
    ...blankLesson('x', 'A lesson'),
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
