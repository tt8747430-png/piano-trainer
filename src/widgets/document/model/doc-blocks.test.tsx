import { Editor } from '@tiptap/core'
import type { EditorState, Transaction } from '@tiptap/pm/state'
import type { Locale } from '@piano/ui/lib'
import { expect, it } from 'vitest'
import { blankLesson, type LessonBlock } from '@/entities/lesson'
import { DEFAULT_STYLE } from '@/shared/lib/style'
import { duplicateBlock, moveBlock, moveBlockTo, turnBlockInto, type TurnInto } from './doc-blocks'
import { fromEditorJson, toEditorJson } from './doc-json'
import { docExtensions } from './doc-schema'
import { docToLesson, lessonToDoc } from './lesson-doc'

const both = (en: string) => ({ en, ru: `ru ${en}` })

type Act = (state: EditorState) => Transaction | null

function after(blocks: readonly LessonBlock[], acts: readonly Act[], locale: Locale = 'en') {
  const lesson = {
    ...blankLesson('x'),
    title: { en: 'A lesson', ru: '' },
    sections: [{ heading: both('First'), blocks: [...blocks] }],
  }
  const editor = new Editor({
    element: null,
    extensions: docExtensions(),
    content: toEditorJson(lessonToDoc(lesson, locale)),
  })
  let state = editor.state.reconfigure({ plugins: editor.extensionManager.plugins })
  for (const act of acts) {
    const tr = act(state)
    if (!tr) throw new Error('The block takes the act')
    state = state.apply(tr)
  }
  editor.destroy()
  return docToLesson(fromEditorJson(state.doc.toJSON()), lesson, locale).sections[0]
}

const into =
  (kind: TurnInto, index = 3): Act =>
  (state) =>
    turnBlockInto(state, index, kind)

const turned = (block: LessonBlock, ...kinds: readonly TurnInto[]) =>
  after(
    [block],
    kinds.map((kind) => into(kind)),
  )?.blocks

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

it.each<[string, Act]>([
  ['moved down', (state) => moveBlock(state, 1, 4)],
  ['dragged to the end', (state) => moveBlockTo(state, 4, 5)],
])('keeps the other language of a copy that is %s', (_, act) => {
  const line: LessonBlock = { kind: 'text', text: both('One') }
  const last: LessonBlock = { kind: 'text', text: both('Two') }
  const blocks = after([line, last], [(state) => duplicateBlock(state, 3), act])?.blocks
  expect(blocks).toEqual([line, last, line])
})

it('keeps the style of a block that becomes another kind', () => {
  const style = { ...DEFAULT_STYLE, radius: 4 } as const
  const line: LessonBlock = { kind: 'text', text: both('One'), style }
  expect(turned(line, 'bullets', 'note', 'subheading')).toEqual([
    { kind: 'subheading', text: both('One'), style },
  ])
  expect(after([line], [into('takeaway')])).toMatchObject({
    takeaway: both('One'),
    takeawayStyle: style,
  })
})

it('keeps a rule written only in the other language when its note becomes text', () => {
  const note: LessonBlock = { kind: 'note', rule: { en: '', ru: 'Правило' }, text: both('Words') }
  expect(turned(note, 'text')).toEqual([
    { kind: 'text', text: { en: '', ru: 'Правило' } },
    { kind: 'text', text: both('Words') },
  ])
})

it('leaves a line to write in when an empty rule becomes a list', () => {
  const blank = { en: '', ru: '' }
  expect(turned({ kind: 'note', rule: blank, text: blank }, 'bullets')).toEqual([
    { kind: 'bullets', bullets: [blank] },
  ])
})
