import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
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
  const row = page.getByRole(as, { name: 'Tie' })
  await expect.element(row).toBeDisabled()
  await expect.element(row).toHaveAccessibleDescription('Choose a note')
})
