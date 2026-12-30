import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementIn, elementsIn } from './lib'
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

it.each(['field', 'bare'] as const)(
  'shows the whole of a long value on its %s button',
  async (look) => {
    const LONG = 'Octave chord, its outer notes a step up and back again'
    const screen = await render(
      <div style={{ width: 300 }}>
        <Picker
          look={look}
          label="Right hand"
          value="long"
          options={[{ value: 'long', label: LONG }]}
          onChange={() => undefined}
        />
      </div>,
    )
    const words = elementsIn(screen.container, 'button > span[aria-hidden]', HTMLElement).find(
      (each) => each.textContent.includes(LONG),
    )
    const button = elementIn(screen.container, 'button', HTMLElement)
    expect(words?.scrollWidth).toBeLessThanOrEqual(words?.clientWidth ?? 0)
    expect(button?.offsetHeight).toBeGreaterThan(44)
  },
)

it.runIf(popover)('never makes a panel wider for an option that is not chosen', async () => {
  const screen = await render(
    <div className="flex w-75">
      <section>
        <Picker
          look="field"
          label="Keys"
          value="one"
          options={[
            { value: 'one', label: 'One key' },
            { value: 'up', label: 'Around the circle of fifths, a fifth higher each time' },
          ]}
          onChange={() => undefined}
        />
      </section>
    </div>,
  )
  expect(elementIn(screen.container, 'section', HTMLElement)?.offsetWidth).toBeLessThanOrEqual(300)
})
