import { PropertyPickerRow } from '@piano/ui'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { TextEditor } from './PropertyEditors'

await allLocalesReady()

const size = { width: window.innerWidth, height: window.innerHeight }
beforeEach(() => page.viewport(size.width, size.height))
afterEach(() => page.viewport(size.width, size.height))

function About() {
  const [about, setAbout] = useState('A slow waltz')
  return (
    <div className="pt-4">
      <PropertyPickerRow title="About" value={about} empty="None">
        {(tools) => (
          <TextEditor
            label="About"
            initial={about}
            maxLength={200}
            multiline
            tools={tools}
            onSave={setAbout}
          />
        )}
      </PropertyPickerRow>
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

it('keeps the editor and its words when a tablet turns', async () => {
  await page.viewport(820, 1180)
  await typed()
  await page.viewport(1180, 820)
  await new Promise((done) => setTimeout(done, 400))
  await expect.element(field).toHaveValue('A quick waltz')
})
