import '@/styles/index.css'
import { useState } from 'react'
import { beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Dialog } from './Dialog'
import { Sheet } from './Sheet'

await allLocalesReady()

beforeEach(() => page.viewport(1280, 800))

const seen = (name: string) => {
  let least = 1
  for (
    let part: Element | null = page.getByRole('dialog', { name }).element();
    part;
    part = part.parentElement
  )
    least = Math.min(least, Number(getComputedStyle(part).opacity))
  return least
}

function NamedThenShared() {
  const [step, setStep] = useState<'start' | 'name' | 'share'>('start')
  return (
    <>
      <button className="ms-100 mt-20" onClick={() => setStep('name')}>
        Share
      </button>
      <Dialog
        open={step === 'name'}
        onOpenChange={(open) => {
          if (!open) setStep((now) => (now === 'name' ? 'start' : now))
        }}
        title="Name it"
        submit={{ label: 'Save', onSubmit: () => setStep('share') }}
      >
        <input aria-label="Name" />
      </Dialog>
      <Sheet
        laptop="popover"
        title="Link"
        open={step === 'share'}
        onOpenChange={(open) => setStep(open ? 'share' : 'start')}
      >
        <p>Anyone with the link</p>
      </Sheet>
    </>
  )
}

it('is seen beside what opened it when a name typed slowly was sent with Enter', async () => {
  await render(<NamedThenShared />)
  const opener = page.getByRole('button', { name: 'Share' })
  const under = opener.element().getBoundingClientRect().bottom
  await opener.click()
  await page.getByRole('textbox', { name: 'Name' }).fill('My sheet')
  await new Promise((done) => setTimeout(done, 1100))
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('dialog', { name: 'Link' })).toBeVisible()
  await expect.poll(() => seen('Link')).toBe(1)
  await expect
    .poll(() => page.getByRole('dialog', { name: 'Link' }).element().getBoundingClientRect().top)
    .toBeGreaterThan(under)
})

it('is seen when it is open from the start, with nothing pressed', async () => {
  await new Promise((done) => setTimeout(done, 1100))
  await render(
    <Sheet laptop="popover" title="Setup" open onOpenChange={() => undefined}>
      <p>Tempo</p>
    </Sheet>,
  )
  await expect.element(page.getByRole('dialog', { name: 'Setup' })).toBeVisible()
  await expect.poll(() => seen('Setup')).toBe(1)
})

it('keeps a side sheet inside the screen however long a line in it is', async () => {
  await render(
    <Sheet laptop="side" title="Player settings" open>
      <div className="flex min-w-0">
        <span className="truncate text-lg">{'Walk the chords of the scale '.repeat(6)}</span>
      </div>
    </Sheet>,
  )
  const line = page.getByText(/^Walk the chords/)
  await expect.element(line).toBeVisible()
  await expect.poll(() => line.element().getBoundingClientRect().right).toBeLessThanOrEqual(1280)
})
