import { Row, Sheet } from '@piano/ui'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { TagsEditor, TextEditor } from './PropertyEditors'

await allLocalesReady()

const size = { width: window.innerWidth, height: window.innerHeight }
beforeEach(() => page.viewport(size.width, size.height))
afterEach(() => page.viewport(size.width, size.height))

function About() {
  const [about, setAbout] = useState('A slow waltz')
  return (
    <div className="pt-4">
      <Sheet
        title="About"
        laptop="popover"
        width="w-96"
        align="end"
        button={<Row opens title="About" value={about} />}
      >
        <TextEditor label="About" initial={about} maxLength={200} multiline onSave={setAbout} />
      </Sheet>
    </div>
  )
}

const field = page.getByRole('textbox', { name: 'About' })

async function typed() {
  await render(<About />)
  await page.getByRole('button', { name: /About/ }).click()
  await field.fill('A quick waltz')
}

it('saves what was typed when a press outside closes the editor', async () => {
  await typed()
  await userEvent.click(document.documentElement, { position: { x: 6, y: 6 }, force: true })
  await expect.poll(() => field.elements().length).toBe(0)
  await expect.element(page.getByText('A quick waltz')).toBeVisible()
})

it('drops what was typed on Escape', async () => {
  await typed()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => field.elements().length).toBe(0)
  await expect.element(page.getByText('A slow waltz')).toBeVisible()
})

it('leaves words that arrived from another device alone when nothing was typed', async () => {
  const saved: string[] = []
  const editor = (about: string) => (
    <Sheet title="About" laptop="popover" button={<Row opens title="About" value={about} />}>
      <TextEditor
        label="About"
        initial={about}
        maxLength={200}
        multiline
        onSave={(text) => saved.push(text)}
      />
    </Sheet>
  )
  const { rerender } = await render(editor('A slow waltz'))
  await page.getByRole('button', { name: /About/ }).click()
  await expect.element(field).toHaveValue('A slow waltz')
  await rerender(editor('A waltz in G'))
  await page.getByRole('button', { name: 'Done' }).click()
  await expect.poll(() => field.elements().length).toBe(0)
  expect(saved).toEqual([])
})

it('keeps the editor and its words when a tablet turns', async () => {
  await page.viewport(820, 1180)
  await typed()
  await page.viewport(1180, 820)
  await new Promise((done) => setTimeout(done, 400))
  await expect.element(field).toHaveValue('A quick waltz')
})

const done = page.getByRole('button', { name: 'Done' })

it('has one Done on a phone, and it saves what was typed', async () => {
  await page.viewport(402, 874)
  await typed()
  expect(done.elements()).toHaveLength(1)
  await done.click()
  await expect.element(page.getByText('A quick waltz')).toBeVisible()
})

function Tags() {
  const [tags, setTags] = useState<readonly string[]>(['hymn'])
  return (
    <Sheet
      title="Tags"
      laptop="popover"
      button={<Row opens title="Tags" value={tags.join(', ')} />}
    >
      <TagsEditor tags={tags} suggestions={() => []} onChange={setTags} />
    </Sheet>
  )
}

it('adds the tag still in the field when Done is pressed', async () => {
  await render(<Tags />)
  await page.getByRole('button', { name: /Tags/ }).click()
  await page.getByRole('textbox').fill('choir')
  await done.click()
  await expect.element(page.getByText('hymn, choir')).toBeVisible()
})
