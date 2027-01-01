import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementsIn } from '../lib'
import { NoteRoll } from './NoteRoll'
import { takeRoll } from './note-roll'

await allLocalesReady()

const TAKE = {
  notes: [
    { midi: midi(60), at: 0, held: 400 },
    { midi: midi(64), at: 1000, held: 400 },
  ],
  bars: [0, 1000, 5000],
  length: 5000,
  fromBar: 1,
  tempo: 60,
}
const PLAYBACK = { playing: null, now: () => 0, onPlayFrom: vi.fn() }

it.each([
  ['over the notes', false],
  ['under them, numbered', true],
])('has each bar’s button as wide as its bar, %s', async (_, numbered) => {
  const screen = await render(
    <div style={{ width: 600 }}>
      <NoteRoll roll={takeRoll(TAKE)} playback={PLAYBACK} numbered={numbered} className="h-40" />
    </div>,
  )
  const lefts = (selector: string) =>
    elementsIn(screen.container, selector, Element).map((each) =>
      Math.round(each.getBoundingClientRect().left),
    )
  expect(lefts('li button')).toEqual(lefts('svg line'))
})

it('counts the notes played once, not again as they are written', async () => {
  const quantised = TAKE.notes.map(({ midi: key }, at) => ({
    midi: key,
    startTick: at * 10080,
    durationTicks: 10080,
    hand: 'rh' as const,
  }))
  await render(<NoteRoll roll={takeRoll(TAKE, { quantised })} className="h-40" />)
  await expect.element(page.getByRole('img', { name: 'Notes: 2 · bars: 2' })).toBeVisible()
})
