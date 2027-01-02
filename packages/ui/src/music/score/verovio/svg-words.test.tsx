import { describe, expect, it } from 'vitest'
import { placeWords } from './svg-words'

const SPACE = 180
const LINES = [0, 1, 2, 3, 4].map((n) => `<path d="M0 ${n * SPACE} L9000 ${n * SPACE}"/>`).join('')

const sung = (note: number, y: number, x: number, said: string, more = '') =>
  `<g class="note"><g class="notehead"><use transform="translate(${note}, ${y}) scale(0.72, 0.72)"/></g><g class="verse"><g class="syl"><text x="${x}" y="1300" font-size="0px"><tspan font-size="400px">${said}</tspan></text>${more}</g></g></g>`

const placed = (notes: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="system"><g class="measure"><g class="staff">${LINES}${notes}</g></g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  placeWords(svg, 'monospace')
  return [...svg.querySelectorAll('text, rect')].map((each) => [
    Number(each.getAttribute('x')),
    Number(each.getAttribute('y')),
  ])
}

describe('the words under a staff', () => {
  it('start half a space before their note where there is room', () => {
    expect(placed(sung(1000, 360, 640, 'home') + sung(4000, 360, 3910, 'at'))).toEqual([
      [910, 1300],
      [3910, 1300],
    ])
  })

  it('move only as far as the next word allows', () => {
    const [first] = placed(sung(1000, 360, 640, 'home') + sung(1950, 360, 1860, 'at'))
    expect(first?.[0]).toBeGreaterThan(640)
    expect(first?.[0]).toBeLessThan(910)
  })

  it("leave the end of a held word's line where the note ends", () => {
    const line = '<rect class="mark" x="1700" y="1300" width="900" height="10"/>'
    expect(placed(sung(1000, 360, 640, 'home', line))[1]).toEqual([1700, 1300])
  })

  it('take the number of their verse along', () => {
    const numbered = sung(1000, 900, 640, 'high').replace(
      '<g class="verse">',
      '<g class="label"><text x="550" y="1300" text-anchor="end">1.</text></g><g class="verse">',
    )
    const [number = [], word = []] = placed(numbered + sung(4000, 360, 3910, 'at'))
    expect(word[0]).toBe(910)
    expect(number).toEqual([820, word[1]])
  })

  it('keep half a space under the lowest note, all on one line', () => {
    const words = placed(sung(1000, 900, 910, 'high') + sung(4000, 360, 3910, 'at'))
    const [low = 0, other = 0] = words.map(([, y]) => y)
    expect(low).toBe(other)
    expect(low).toBeGreaterThan(1340)
    expect(low).toBeLessThan(1400)
  })
})

it('stay where they are when the words of one bar are raised', () => {
  const raised = sung(1000, 900, 910, 'high').replace(
    '<g class="verse">',
    '<g class="verse" transform="translate(0 -360)">',
  )
  const still = placed(sung(1000, 900, 910, 'high') + sung(4000, 360, 3910, 'at'))
  expect(placed(raised + sung(4000, 360, 3910, 'at'))).toEqual(still)
})
