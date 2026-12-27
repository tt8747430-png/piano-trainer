import '@/styles/index.css'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { MakeSheet } from './MakeSheet'
import { SettingsWindow } from './SettingsWindow'

let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
})

afterEach(() => page.viewport(was.width, was.height))

const WINDOWS = { MakeSheet, SettingsWindow }

function Name() {
  const [name, setName] = useState('')
  return <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
}

function Opened({ kind }: { kind: keyof typeof WINDOWS }) {
  const [open, setOpen] = useState(true)
  const Window = WINDOWS[kind]
  return (
    <Window open={open} onOpenChange={setOpen} title="New playlist">
      <Name />
    </Window>
  )
}

const TURNS = [
  [820, 1180],
  [1180, 820],
] as const

for (const kind of ['MakeSheet', 'SettingsWindow'] as const)
  for (const [from, to] of TURNS)
    it(`${kind} keeps what was typed when the window goes from ${from} to ${to}`, async () => {
      await page.viewport(from, to)
      await render(<Opened kind={kind} />)
      const field = page.getByRole('textbox', { name: 'Name' })
      await field.fill('Evening songs')
      await page.viewport(to, from)
      await new Promise((resolve) => setTimeout(resolve, 600))
      await expect.element(field).toHaveValue('Evening songs')
    })

it('a window opened on the laptop fits a narrow one', async () => {
  await page.viewport(1280, 800)
  await render(<Opened kind="MakeSheet" />)
  await page.viewport(402, 800)
  await new Promise((resolve) => setTimeout(resolve, 600))
  const box = page.getByRole('dialog').element().getBoundingClientRect()
  expect(box.left).toBeGreaterThanOrEqual(0)
  expect(box.right).toBeLessThanOrEqual(402)
})
