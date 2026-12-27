import { expect, it } from 'vitest'
import { marksOf } from './svg-marks'

it('finds a mark where it is drawn after it was moved', () => {
  const host = document.createElement('div')
  host.innerHTML = `<svg><g id="k-treble-0-1-hairpin_20160" class="hairpin" transform="translate(500, -40)">
    <polyline points="900,480 100,500 900,520"></polyline>
  </g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The hairpin is drawn')
  const [hairpin] = marksOf(svg, 180, (box) => box, 'treble')
  expect(hairpin).toMatchObject({ left: 600, right: 1400, top: 440, bottom: 480 })
  expect(hairpin?.ends).toEqual({ start: 460, end: 460 })
})
