import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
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
})
