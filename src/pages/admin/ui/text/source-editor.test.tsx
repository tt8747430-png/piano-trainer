import { EditorView } from '@codemirror/view'
import { useLayoutEffect, useRef, useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { SourceEditor } from './SourceEditor'

const shownEditor = () => {
  const view = EditorView.findFromDOM(document.body)
  if (!view) throw new Error('No editor on the page')
  return view
}

const type = (text: string) => {
  const view = shownEditor()
  const at = view.state.doc.length
  view.dispatch({ changes: { from: at, insert: text }, selection: { anchor: at + text.length } })
}

function Source() {
  const [value, setValue] = useState('')
  const typed = useRef(false)
  useLayoutEffect(() => {
    if (value !== 'a' || typed.current) return
    typed.current = true
    type('b')
  }, [value])
  return (
    <>
      <SourceEditor
        value={value}
        label="Source"
        words={{ block: 'Block', inline: 'Inline' }}
        problems={[]}
        goal={null}
        onChange={setValue}
      />
      <button type="button" onClick={() => setValue('restored')}>
        Restore
      </button>
      <output>{value}</output>
    </>
  )
}

it('keeps a letter typed while the one before it is being drawn, and takes a text set from outside', async () => {
  await render(<Source />)
  type('a')
  await expect.element(page.getByRole('status')).toHaveTextContent('ab')
  expect(shownEditor().state.doc.toString()).toBe('ab')
  await page.getByRole('button', { name: 'Restore' }).click()
  await expect.poll(() => shownEditor().state.doc.toString()).toBe('restored')
})
