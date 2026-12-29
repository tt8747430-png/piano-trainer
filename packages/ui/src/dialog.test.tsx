import '@/styles/index.css'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Dialog } from './Dialog'
import { Stepper } from './Stepper'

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
    <Dialog size={size} open={open} onOpenChange={setOpen} title="New playlist">
      <Name />
    </Dialog>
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
      <Dialog
        open
        onOpenChange={() => undefined}
        title="New playlist"
        submit={{ label: 'Create', onSubmit: () => undefined }}
      >
        <Name />
      </Dialog>,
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
    ['a window to read', <Dialog open onOpenChange={nothing} title="Shortcuts" children="Space" />],
    [
      'a window to save',
      <Dialog
        open
        onOpenChange={nothing}
        title="Shortcuts"
        submit={{ label: 'Save', onSubmit: nothing }}
        children="Space"
      />,
    ],
    [
      'a page on the phone',
      <Dialog open onOpenChange={nothing} title="Shortcuts" phone="page" children="Space" />,
    ],
  ])('gives the focus to %s itself, not to its Close', async (_, dialog) => {
    await render(dialog)
    await expect.element(page.getByRole('dialog', { name: 'Shortcuts' })).toHaveFocus()
  })
})

function MountedOpen() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Comment</button>
      {open ? (
        <Dialog
          open
          onOpenChange={setOpen}
          title="New comment"
          phone="page"
          submit={{ label: 'Save', onSubmit: () => setOpen(false) }}
        >
          <Name />
        </Dialog>
      ) : null}
    </>
  )
}

it.each([402, 1280])('starts in its field and gives the focus back at %i', async (width) => {
  await page.viewport(width, 800)
  await render(<MountedOpen />)
  const opener = page.getByRole('button', { name: 'Comment' })
  await opener.click()
  await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect.element(opener).toHaveFocus()
})

it('submits a number that stands between the steps of its stepper', async () => {
  const onSubmit = vi.fn()
  await render(
    <Dialog open onOpenChange={vi.fn()} title="New song" submit={{ label: 'Create', onSubmit }}>
      <Stepper label="Tempo" value={80} min={30} max={240} step={4} onChange={vi.fn()} />
    </Dialog>,
  )
  await page.getByRole('button', { name: 'Create', exact: true }).click()
  expect(onSubmit).toHaveBeenCalledOnce()
})

it('leaves a number that can be stepped alone when it opens, so no keyboard rises', async () => {
  await render(
    <Dialog
      open
      onOpenChange={vi.fn()}
      title="Record"
      submit={{ label: 'Start', onSubmit: vi.fn() }}
    >
      <Stepper label="Tempo" value={80} min={30} max={240} step={4} onChange={vi.fn()} />
    </Dialog>,
  )
  const dialog = page.getByRole('dialog', { name: 'Record' })
  await expect.poll(() => dialog.element().contains(document.activeElement)).toBe(true)
  await expect.element(page.getByRole('textbox', { name: 'Tempo' })).not.toHaveFocus()
})
