import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ChordFunctionLine } from './ChordFunctionLine'
import { ChordFunctionTiles } from './ChordFunctionTiles'

const CHORDS = [
  { numeral: 'I', chord: 'C', role: { role: 'home' } },
  { numeral: 'V', chord: 'G', role: { role: 'tension' } },
] as const

it('plays the chord whose tile is pressed and shows which one sounds', async () => {
  const onPlay = vi.fn()
  await render(<ChordFunctionTiles label="Chords" chords={CHORDS} sounding={0} onPlay={onPlay} />)
  await expect
    .element(page.getByRole('button', { name: 'I', exact: true }))
    .toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'V', exact: true }).click()
  expect(onPlay).toHaveBeenCalledExactlyOnceWith(1)
})

it('has a still line, one picture with nothing to press', async () => {
  await render(<ChordFunctionLine label="I V" chords={CHORDS} />)
  await expect.element(page.getByRole('img', { name: 'I V' })).toBeVisible()
  expect(page.getByRole('button').query()).toBeNull()
})
