import { useState } from 'react'
import { midi, type Hand } from '@piano/music'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { MIDI_HOOK } from '../../lib/dom-hooks'
import { elementIn, elementsIn } from '../../lib/elements'
import type { KeyMarks } from '../piano-keyboard/key-look'
import { roomAbove } from './camera'
import { standsApart, standsOf } from './choreography'
import { PianoKeyboard } from '../piano-keyboard/PianoKeyboard'
import { Piano3D } from './Piano3D'

await allLocalesReady()
afterEach(() => vi.restoreAllMocks())

const WIDTH = 390
const FITS = { from: midi(36), to: midi(84) }

const chord = (...fingered: readonly (readonly [number, Hand, 1 | 3 | 5])[]): KeyMarks =>
  new Map(
    fingered.map(([key, hand, number]) => [midi(key), { tone: hand, finger: { hand, number } }]),
  )
const WIDE = chord([43, 'lh', 5], [50, 'lh', 1], [67, 'rh', 1], [71, 'rh', 3], [74, 'rh', 5])
const CLOSE = chord([48, 'lh', 5], [55, 'lh', 1], [60, 'rh', 1], [64, 'rh', 3], [67, 'rh', 5])

const piano = (marks: KeyMarks) => (
  <div data-testid="place" style={{ width: WIDTH }}>
    <Piano3D
      kind="3d"
      fits={{ ...FITS }}
      namedKeys="c"
      hands
      angle="seat"
      music={undefined}
      marks={marks}
      onKeyPress={vi.fn()}
      onFlat={vi.fn()}
    />
  </div>
)
const height = () => page.getByTestId('place').element().clientHeight
const roomOver = (marks: KeyMarks) =>
  roomAbove(
    { width: WIDTH, height: height() },
    FITS,
    standsApart({ rh: standsOf(marks, 'rh')[0], lh: standsOf(marks, 'lh')[0] }),
    'seat',
  )

function Switching() {
  const [flat, setFlat] = useState(false)
  return (
    <PianoKeyboard
      view={
        flat
          ? { kind: '2d', shows: undefined, leastKeyPx: 26 }
          : { kind: '3d', angle: 'seat', music: undefined, onFlat: () => setFlat(true) }
      }
      fits={FITS}
      namedKeys="c"
      hands={false}
      onKeyPress={vi.fn()}
    />
  )
}

describe('the height of the 3D piano under two hands on a still chord', () => {
  it('leaves room for the keys’ names and no more', async () => {
    await render(piano(WIDE))
    await expect.poll(() => Math.round(roomOver(WIDE))).toBe(34)
  })

  it('stays as it is when the hands come closer, so the page keeps still', async () => {
    const screen = await render(piano(WIDE))
    await expect.poll(() => Math.round(roomOver(WIDE))).toBe(34)
    const before = height()
    await screen.rerender(piano(CLOSE))
    expect(height()).toBe(before)
  })
})

it('says that it did not load, and takes the focus to its keys when it is tried again', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.spyOn(console, 'error').mockReturnValue(undefined)
  await render(piano(WIDE))
  await expect.element(page.getByRole('alert')).toHaveTextContent('The 3D piano didn’t load.')
  const again = page.getByRole('button', { name: 'Try again' })
  elementIn(document, 'button:not([data-midi])', HTMLButtonElement)?.focus()
  await expect.element(again).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(document.activeElement).toBe(
    elementIn(document, `${MIDI_HOOK.is(FITS.from)}`, HTMLButtonElement),
  )
})

it('takes the focus to the flat piano’s keys when it is shown instead', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.spyOn(console, 'error').mockReturnValue(undefined)
  await render(<Switching />)
  const flat = page.getByRole('button', { name: 'Show the 2D piano' })
  await expect.element(flat).toBeVisible()
  elementsIn(document, 'button:not([data-midi])', HTMLButtonElement).at(-1)?.focus()
  await expect.element(flat).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => MIDI_HOOK.read(document.activeElement)).toBe(String(FITS.from))
})
