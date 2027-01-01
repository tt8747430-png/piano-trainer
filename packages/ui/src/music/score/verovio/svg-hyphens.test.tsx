import { describe, expect, it } from 'vitest'
import { fitHyphens } from './svg-hyphens'

const syllable = (x: number, said: string, more = '', joined = '') =>
  `<g class="verse ${joined}"><g class="syl"><text x="${x}" y="3000" font-size="0px"><tspan font-size="400px">${said}</tspan></text>${more}</g></g>`

const hyphen = (x: number) => `<rect class="mark" x="${x}" y="2900" width="100" height="22"/>`
const extender = (x: number) => `<rect class="mark" x="${x}" y="3000" width="900" height="10"/>`

const fitted = (words: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="system">${words}</g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  fitHyphens(svg, 'monospace')
  return [...svg.querySelectorAll('rect.mark')].map((mark) => ({
    x: Number(mark.getAttribute('x')),
    width: Number(mark.getAttribute('width')),
  }))
}

describe('a hyphen between two syllables', () => {
  it('stands in the middle of the room between the letters', () => {
    const [mark] = fitted(syllable(0, 'Doam', hyphen(900)) + syllable(1360, 'ne'))
    expect(mark?.width).toBe(100)
    expect(mark?.x).toBeGreaterThan(1090)
    expect(mark?.x).toBeLessThan(1130)
  })

  it('is shorter where the syllables stand close', () => {
    const [mark] = fitted(syllable(0, 'Doam', hyphen(930)) + syllable(1060, 'ne'))
    expect(mark?.width).toBeGreaterThanOrEqual(60)
    expect(mark?.width).toBeLessThan(100)
  })

  it('is left out where the syllables touch, so the word reads whole', () => {
    expect(fitted(syllable(0, 'Doam', hyphen(930)) + syllable(970, 'ne'))).toEqual([])
  })

  it('stays at the end of a line, where nothing follows', () => {
    expect(fitted(syllable(0, 'Doam', hyphen(1100)))).toEqual([{ x: 1100, width: 100 }])
  })

  it('is drawn after a word that goes on in the next line', () => {
    const [mark] = fitted(syllable(0, 'Glo', '', 'joined'))
    expect(mark?.width).toBe(100)
    expect(mark?.x).toBeGreaterThan(720)
    expect(mark?.x).toBeLessThan(780)
    expect(fitted(syllable(0, 'Glo') + syllable(900, 'ria'))).toEqual([])
  })

  it('spreads several hyphens evenly over a long gap', () => {
    const marks = fitted(syllable(0, 'Doam', hyphen(900) + hyphen(1900)) + syllable(3960, 'ne'))
    const [first = 0, second = 0] = marks.map((mark) => mark.x + mark.width / 2)
    expect(first - 960).toBeCloseTo(3960 - second, -2)
    expect(second - first).toBeCloseTo(first - 960, -2)
  })

  it('starts the line of a held syllable after its letters and keeps its end', () => {
    const [line] = fitted(syllable(0, 'Doam', extender(900)) + syllable(2000, 'ne'))
    expect(line?.x).toBeGreaterThan(960)
    expect(line?.x).toBeLessThan(1000)
    expect((line?.x ?? 0) + (line?.width ?? 0)).toBe(1800)
  })

  it('leaves the line of a held syllable alone where it is clear', () => {
    expect(fitted(syllable(0, 'Doam', extender(980)) + syllable(1000, 'ne'))).toEqual([
      { x: 980, width: 900 },
    ])
  })
})
