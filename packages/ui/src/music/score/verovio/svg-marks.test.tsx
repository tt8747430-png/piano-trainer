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

it('finds an arpeggio along its chord, though it is drawn as a turned row', () => {
  const host = document.createElement('div')
  host.innerHTML = `<svg><g id="k-treble-0-1-arpeggio" class="arpeg" transform="rotate(-90.000000 700,1500)">
    <path d="M700 1450 L1200 1550"></path>
  </g></svg>`
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('The arpeggio is drawn')
  const [arpeggio] = marksOf(svg, 180, (box) => box, 'treble')
  expect(arpeggio).toMatchObject({ left: 650, right: 750, top: 1000, bottom: 1500 })
})

it('reads a mark whose note began on the line before', () => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g id="k-treble--48-1-fermata"><use href="#E4C0-x" transform="translate(100, 100) scale(0.72, 0.72)"/></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  expect(marksOf(svg, 180, (box) => box, 'treble')).toMatchObject([
    { staff: 'treble', tick: -48, kind: 'fermata' },
  ])
})
