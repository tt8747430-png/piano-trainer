import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ActionMenu } from './ActionMenu'
import { Button } from './Button'
import { Picker } from './Picker'

await allLocalesReady()

const { innerWidth, innerHeight } = window
const HEIGHT = 780
const VOICINGS = Array.from({ length: 12 }, (_, index) => `Voicing ${index + 1}`)
const LAST = 'Voicing 12'

beforeEach(() => page.viewport(1520, HEIGHT))
afterEach(() => page.viewport(innerWidth, innerHeight))

const KINDS = {
  menu: (chosen: string) => (
    <ActionMenu
      label="Voicing"
      button={<Button>Voicing</Button>}
      actions={VOICINGS.map((voicing) => ({
        key: voicing,
        label: voicing,
        checked: voicing === chosen,
        onSelect: () => undefined,
      }))}
    />
  ),
  picker: (chosen: string) => (
    <Picker
      label="Voicing"
      value={chosen}
      options={VOICINGS.map((voicing) => ({ value: voicing, label: voicing }))}
      onChange={() => undefined}
    />
  ),
} as const

const FRAME = { menu: 'menu', picker: 'dialog' } as const
const ROW = { menu: 'menuitemradio', picker: 'option' } as const

const open = async (kind: keyof typeof KINDS, top: number, chosen: string) => {
  await render(<div style={{ position: 'fixed', top, left: 500 }}>{KINDS[kind](chosen)}</div>)
  const trigger = page.getByRole('button', { name: /Voicing/ })
  await userEvent.click(trigger)
  const frame = page.getByRole(FRAME[kind])
  await expect.element(frame).toBeVisible()
  await expect.poll(() => frame.element().getAnimations().length).toBe(0)
  return {
    trigger: trigger.element().getBoundingClientRect(),
    frame: frame.element().getBoundingClientRect(),
    row: (name: string) =>
      page.getByRole(ROW[kind], { name, exact: true }).element().getBoundingClientRect(),
  }
}

it.each([
  { kind: 'menu', top: 460, side: 'below' },
  { kind: 'menu', top: 600, side: 'above' },
  { kind: 'picker', top: 460, side: 'below' },
  { kind: 'picker', top: 600, side: 'above' },
] as const)('opens a long $kind $side a button at $top', async ({ kind, top, side }) => {
  const { trigger, frame } = await open(kind, top, 'Voicing 1')
  if (side === 'below') expect(frame.top).toBeGreaterThanOrEqual(trigger.bottom)
  else expect(frame.bottom).toBeLessThanOrEqual(trigger.top)
  expect(frame.top).toBeGreaterThanOrEqual(0)
  expect(frame.bottom).toBeLessThanOrEqual(HEIGHT)
  expect(frame.height).toBeGreaterThan(5 * 44)
})

it.each(['menu', 'picker'] as const)('shows the chosen row of a long %s', async (kind) => {
  const { frame, row } = await open(kind, 460, LAST)
  expect(row(LAST).bottom).toBeLessThanOrEqual(frame.bottom)
  expect(row(LAST).top).toBeGreaterThanOrEqual(frame.top)
})

it('starts the keyboard on the chosen row of a menu', async () => {
  await render(<div style={{ position: 'fixed', top: 460, left: 500 }}>{KINDS.menu(LAST)}</div>)
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('menuitemradio', { name: LAST })).toHaveFocus()
  await userEvent.keyboard('{ArrowUp}')
  await expect.element(page.getByRole('menuitemradio', { name: 'Voicing 11' })).toHaveFocus()
})
