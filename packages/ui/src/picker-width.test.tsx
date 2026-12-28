import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementIn } from './lib'
import { Picker } from './Picker'

await allLocalesReady()

const HANDS = [
  { value: 'both', label: 'Both hands' },
  { value: 'left', label: 'Left' },
  { value: 'melody', label: 'Melody and bass' },
]

const popover = window.matchMedia('(min-width: 30rem)').matches

it.runIf(popover).each(['field', 'bare', 'quiet'] as const)(
  'opens a list as wide as its %s button, whichever option is chosen',
  async (look) => {
    const screen = await render(
      <Picker look={look} label="Hands" value="left" options={HANDS} onChange={() => undefined} />,
    )
    const button = elementIn(screen.container, 'button', HTMLElement)
    await userEvent.click(screen.getByRole('button'))
    await expect.element(screen.getByRole('option', { name: 'Melody and bass' })).toBeVisible()
    const list = elementIn(document, '[data-slot=popover-content]', HTMLElement)
    expect(list?.offsetWidth).toBe(button?.offsetWidth)
  },
)
