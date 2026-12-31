import { afterEach, expect, it, vi } from 'vitest'
import { Play } from 'lucide-react'

import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Group } from './Group'
import { Picker } from './Picker'
import { Row } from './Row'
import { Surface } from './row-surface'

await allLocalesReady()

const { innerWidth, innerHeight } = window
const LEAST_ROOM = 4

afterEach(() => page.viewport(innerWidth, innerHeight))

it('keeps a two-line name clear of the lines around its row', async () => {
  await render(
    <Surface value="band">
      <div style={{ width: 296 }}>
        <Row
          as="static"
          title="Gap after final barlines"
          control={<span style={{ width: 128, height: 40, flexShrink: 0 }} />}
        />
      </div>
    </Surface>,
  )
  const name = page.getByText('Gap after final barlines').element()
  const row = name.closest('[data-slot=row]') ?? name
  const words = name.getBoundingClientRect()
  const frame = row.getBoundingClientRect()
  expect(words.height).toBeGreaterThan(30)
  expect(words.top - frame.top).toBeGreaterThanOrEqual(LEAST_ROOM)
  expect(frame.bottom - words.bottom).toBeGreaterThanOrEqual(LEAST_ROOM)
})

it.each(['button', 'switch'] as const)('is off when it says why, as a %s', async (as) => {
  await render(
    as === 'switch' ? (
      <Row as="switch" title="Tie" checked reason="Choose a note" onCheckedChange={() => {}} />
    ) : (
      <Row title="Tie" reason="Choose a note" onClick={() => {}} />
    ),
  )
  const row = page.getByRole(as, { name: /^Tie/ })
  await expect.element(row).toBeDisabled()
  await expect.element(page.getByText('Choose a note')).toBeVisible()
})

it('is one row with its info sign: the row opens anywhere but on the sign', async () => {
  const open = vi.fn()
  await render(
    <Surface value="card">
      <Row
        as="select"
        title="Keyboard delay"
        info="Measure it here."
        value="Not set"
        onClick={open}
      />
    </Surface>,
  )
  const row = page.getByRole('button', { name: 'Keyboard delay Not set' })
  const sign = page.getByRole('button', { name: 'About Keyboard delay' })
  const { right } = row.element().getBoundingClientRect()
  expect(right).toBe(row.element().parentElement?.getBoundingClientRect().right)
  await sign.click()
  await expect.element(page.getByText('Measure it here.')).toBeVisible()
  expect(open).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  await page.getByText('Not set').click({ force: true })
  expect(open).toHaveBeenCalledOnce()
})

it('keeps its height in a page of a fixed height, beside a row with actions', async () => {
  await render(
    <div style={{ display: 'flex', flexDirection: 'column', height: 400 }}>
      <Group label="Playing">
        <Row title="Song" controls={<button type="button">More</button>} />
        <Row as="static" title="Touch" control={<div style={{ width: 90, height: 44 }} />} />
      </Group>
    </div>,
  )
  const row = page.getByText('Touch').element().closest('[data-slot=row]')
  expect(row?.getBoundingClientRect().height).toBe(60)
})

it('says that a row which plays in place is playing, and shows Stop', async () => {
  const row = (playing: boolean) => (
    <Row icon={Play} paint="yellow" playing={playing} title="E7 into Am" onClick={() => {}} />
  )
  const screen = await render(row(false))
  const button = screen.getByRole('button', { name: 'E7 into Am' })
  await expect.element(button).toHaveAttribute('aria-pressed', 'false')
  expect(button.element().querySelector('.lucide-play')).not.toBeNull()
  await screen.rerender(row(true))
  await expect.element(button).toHaveAttribute('aria-pressed', 'true')
  expect(button.element().querySelector('.lucide-square')).not.toBeNull()
})

it.each(['card', 'panel'] as const)(
  'ends a picker’s arrows where a link’s arrow ends, on a %s',
  async (surface) => {
    await render(
      <Surface value={surface}>
        <div className="pointer-events-none">
          <Row as="select" title="Sound" />
          <Row
            as="static"
            title="Level"
            control={
              <Picker
                label="Level"
                look="quiet"
                value="a"
                options={[{ value: 'a', label: 'Easy' }]}
                onChange={() => {}}
              />
            }
          />
        </div>
      </Surface>,
    )
    const ends = [
      page.getByRole('button', { name: 'Sound' }),
      page.getByRole('button', { name: 'Easy, Level' }),
    ].map((button) => button.element().querySelector('svg')?.getBoundingClientRect().right)
    expect(ends[1]).toBe(ends[0])
  },
)
