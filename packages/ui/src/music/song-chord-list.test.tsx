import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { elementsIn } from '../lib'
import '@/styles/index.css'
import { SongChordList } from './SongChordList'

const CHORDS = [
  { symbol: 'C', keys: [60, 64, 67].map(midi), ring: null, notes: [] },
  { symbol: 'D', keys: [62, 66, 69].map(midi), ring: null, notes: [] },
]

it('shows the sounding chord in yellow, its name and its keys, and no other', async () => {
  const { container } = await render(
    <>
      <i className="bg-play" />
      <SongChordList look="strip" chords={CHORDS} sounding="D" onChord={() => {}} />
    </>,
  )
  const [swatch] = elementsIn(container, 'i', HTMLElement)
  const yellow = swatch ? getComputedStyle(swatch).backgroundColor : ''
  const [other, sounding] = page.getByRole('button').elements()
  const lit = (button: Element | undefined) =>
    button
      ? elementsIn(button, 'rect[data-held]', SVGRectElement).filter(
          (key) => getComputedStyle(key).fill === yellow,
        ).length
      : 0
  expect(sounding && getComputedStyle(sounding).backgroundColor).toBe(yellow)
  expect(lit(sounding)).toBe(3)
  expect(other && getComputedStyle(other).backgroundColor).not.toBe(yellow)
  expect(lit(other)).toBe(0)
})
