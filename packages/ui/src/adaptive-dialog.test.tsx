import '@/styles/index.css'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { AdaptiveDialog } from './AdaptiveDialog'

await allLocalesReady()

let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
})

afterEach(() => page.viewport(was.width, was.height))

function Name() {
  const [name, setName] = useState('')
  return <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
}

function Opened({ size }: { size: 'small' | 'tall' }) {
  const [open, setOpen] = useState(true)
  return (
    <AdaptiveDialog size={size} open={open} onOpenChange={setOpen} title="New playlist">
      <Name />
    </AdaptiveDialog>
  )
}

const TURNS = [
  [820, 1180],
  [1180, 820],
] as const

for (const size of ['small', 'tall'] as const)
  for (const [from, to] of TURNS)
    it(`a ${size} window keeps what was typed when the screen goes from ${from} to ${to}`, async () => {
      await page.viewport(from, to)
      await render(<Opened size={size} />)
      const field = page.getByRole('textbox', { name: 'Name' })
      await field.fill('Evening songs')
      await page.viewport(to, from)
      await new Promise((resolve) => setTimeout(resolve, 600))
      await expect.element(field).toHaveValue('Evening songs')
    })

it('a window opened on the laptop fits a narrow one', async () => {
  await page.viewport(1280, 800)
  await render(<Opened size="small" />)
  await page.viewport(402, 800)
  await new Promise((resolve) => setTimeout(resolve, 600))
  const box = page.getByRole('dialog').element().getBoundingClientRect()
  expect(box.left).toBeGreaterThanOrEqual(0)
  expect(box.right).toBeLessThanOrEqual(402)
})

for (const [width, height] of [
  [402, 800],
  [1280, 800],
] as const)
  it(`a window with a field opens on the field, with one way to cancel, at ${width}`, async () => {
    await page.viewport(width, height)
    await render(
      <AdaptiveDialog
        open
        onOpenChange={() => undefined}
        title="New playlist"
        submit={{ label: 'Create', onSubmit: () => undefined }}
      >
        <Name />
      </AdaptiveDialog>,
    )
    await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    await expect.element(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

it('a phone sheet with nothing to submit closes with Done, not Cancel', async () => {
  await page.viewport(402, 800)
  await render(<Opened size="tall" />)
  await expect.element(page.getByRole('button', { name: 'Done' })).toBeVisible()
  expect(page.getByRole('button', { name: 'Cancel' }).query()).toBeNull()
})

describe('without a field to fill in', () => {
  const nothing = () => undefined

  it.each([
    [
      'a window to read',
      <AdaptiveDialog open onOpenChange={nothing} title="Shortcuts" children="Space" />,
    ],
    [
      'a window to save',
      <AdaptiveDialog
        open
        onOpenChange={nothing}
        title="Shortcuts"
        submit={{ label: 'Save', onSubmit: nothing }}
        children="Space"
      />,
    ],
    [
      'a page on the phone',
      <AdaptiveDialog
        open
        onOpenChange={nothing}
        title="Shortcuts"
        phone="page"
        children="Space"
      />,
    ],
  ])('gives the focus to %s itself, not to its Close', async (_, dialog) => {
    await render(dialog)
    await expect.element(page.getByRole('dialog', { name: 'Shortcuts' })).toHaveFocus()
  })
})
