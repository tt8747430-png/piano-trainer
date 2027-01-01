import { Toaster } from '@piano/ui'
import { Editor } from '@tiptap/core'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson } from '@/entities/lesson'
import { allLocalesReady, i18n } from '@/shared/i18n'
import '@/styles/index.css'
import { toEditorJson } from '../model/doc-json'
import { docExtensions } from '../model/doc-schema'
import { lessonToDoc } from '../model/lesson-doc'
import { editActions } from './menus'

await allLocalesReady()

it('takes the Undo of a removed block away with the editor', async () => {
  await render(<Toaster />)
  const lesson = {
    ...blankLesson('x'),
    sections: [
      {
        heading: { en: 'First', ru: '' },
        blocks: [{ kind: 'note', text: { en: 'Slowly.', ru: '' } }],
      },
    ],
  } as const
  const editor = new Editor({
    element: document.createElement('div'),
    extensions: docExtensions(),
    content: toEditorJson(lessonToDoc(lesson, 'en')),
  })
  const note = editor.state.doc.childCount - 1
  editActions(editor, note, i18n.getFixedT('en', 'learn'))
    .find(({ key }) => key === 'remove')
    ?.onSelect()
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect.element(undo).toBeVisible()
  editor.destroy()
  await expect.element(undo).not.toBeInTheDocument()
})
