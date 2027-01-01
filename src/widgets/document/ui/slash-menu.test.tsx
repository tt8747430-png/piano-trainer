import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson } from '@/entities/lesson'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { LessonTextEditor } from './RichTextEditor'
import { SlashMenu } from './SlashMenu'

await allLocalesReady()

describe('the slash menu', () => {
  it('waits for the editor to be on the page before it labels the field', async () => {
    const editor = new Editor({ element: null, extensions: [StarterKit] })
    const shown = await render(
      <div>
        <SlashMenu
          editor={editor}
          locale="en"
          frame={{ current: null }}
          keysRef={{ current: null }}
        />
        <p>Lesson</p>
      </div>,
    )
    await expect.element(shown.getByText('Lesson')).toBeVisible()
    editor.destroy()
  })
  it('opens for a slash typed again where Escape closed it', async () => {
    const lesson = {
      ...blankLesson('x'),
      sections: [
        {
          heading: { en: 'First', ru: '' },
          blocks: [{ kind: 'text', text: { en: 'Play', ru: '' } }],
        },
      ],
    } as const
    await render(<LessonTextEditor initial={lesson} locale="en" onChange={() => undefined} />)
    await page.getByText('Play').click()
    const menu = page.getByRole('listbox')
    await userEvent.keyboard('{End} /')
    await expect.element(menu).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(menu).not.toBeInTheDocument()
    await userEvent.keyboard('{Backspace}/')
    await expect.element(menu).toBeVisible()
  })
})
