import { describe, expect, it } from 'vitest'
import '@/styles/index.css'
import { alignDynamicsLines } from './svg-dynamics-line'

const staff = (top: number) =>
  `<g class="staff">${[0, 1, 2, 3, 4]
    .map((line) => `<path d="M0 ${top + line * 180} L4000 ${top + line * 180}"/>`)
    .join('')}</g>`

const page = (marks: string) => {
  const holder = document.createElement('div')
  holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><g class="system"><g class="measure">${staff(1000)}${staff(3000)}${marks}</g></g></svg>`
  const svg = holder.querySelector('svg')
  if (!svg) throw new Error('no svg')
  return svg
}

describe('alignDynamicsLines', () => {
  it('puts p, its crescendo and f on one line between the staves', () => {
    const svg = page(
      `<g class="dynam" id="p"><use href="#E520" transform="translate(100, 2100) scale(0.72, 0.72)"/></g>` +
        `<g class="hairpin" id="h"><polyline points="2000,2400 400,2300 2000,2200"/></g>` +
        `<g class="dynam" id="f"><use href="#E522" transform="translate(2100, 2250) scale(0.72, 0.72)"/></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('#p')?.getAttribute('transform')).toBe('translate(0, 281)')
    expect(svg.querySelector('#h')?.getAttribute('transform')).toBeNull()
    expect(svg.querySelector('#f')?.getAttribute('transform')).toBe('translate(0, 131)')
  })

  it.each([
    ['after', '<sign/><tspan font-size="405px"> con sordina</tspan>', 'start', 738],
    ['before', '<tspan font-size="405px">sempre </tspan><sign/>', 'end', 1262],
    ['in brackets', '<tspan font-size="405px">(</tspan><sign/>', 'middle', 1000],
    ['on its own', '<sign/>', 'middle', 1000],
  ])('centres a dynamic on its beat with its words %s', (_, runs, anchor, x) => {
    const sign = '<tspan font-family="Bravura" font-size="720px">\uE52B</tspan>'
    const svg = page(
      `<g class="dynam"><text x="1000" y="2100" text-anchor="middle" font-size="0px"><tspan class="text">${runs.replace('<sign/>', sign)}</tspan></text></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    const text = svg.querySelector('.dynam text')

    expect(text?.getAttribute('text-anchor')).toBe(anchor)
    expect(Number(text?.getAttribute('x'))).toBe(x)
  })

  it('moves the words under a hairpin down with it, and leaves words clear of it alone', () => {
    const words = (id: string, x: number) =>
      `<g class="dir" id="${id}"><text x="${x}" y="2600" font-size="0px"><tspan font-size="405px">dim.</tspan></text></g>`
    const svg = page(
      `<g class="hairpin" id="h"><polyline points="400,2200 2000,2100 400,2000"/></g>` +
        `<g class="dynam" id="f"><use href="#E522" transform="translate(2100, 2381) scale(0.72, 0.72)"/></g>` +
        words('under', 1500) +
        words('clear', 3000),
    )
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('#h')?.getAttribute('transform')).toBe('translate(0, 200)')
    expect(svg.querySelector('#under')?.getAttribute('transform')).toBe('translate(0, 200)')
    expect(svg.querySelector('#clear')?.getAttribute('transform')).toBeNull()
  })

  it('starts a hairpin after the word at its beginning, on one line, as Dorico does', () => {
    const cresc = `<g class="dir" id="cresc"><text x="400" y="2600" font-size="0px"><tspan font-size="400px">cresc.</tspan></text></g>`
    const hairpin = `<g class="hairpin" id="h"><polyline points="4000,2200 400,2100 4000,2000"/></g>`
    const start = (svg: SVGSVGElement) =>
      Number(svg.querySelector('#h polyline')?.getAttribute('points')?.split(/[ ,]/)[2])
    const svg = page(hairpin + cresc)
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('#cresc')?.getAttribute('transform')).toBe('translate(0, -419)')
    expect(start(svg)).toBeGreaterThan(1000)
    expect(start(svg)).toBeLessThan(2000)
    const later = page(hairpin + cresc.replace('x="400"', 'x="1200"'))
    alignDynamicsLines(later, 'serif')
    expect(later.querySelector('#cresc')?.getAttribute('transform')).toBe('translate(0, -419)')
    expect(start(later)).toBeGreaterThan(1900)
    const behindP = page(
      `<g class="dynam"><use href="#E520" transform="translate(400, 2181) scale(0.72, 0.72)"/></g>` +
        hairpin +
        cresc,
    )
    alignDynamicsLines(behindP, 'serif')
    expect(behindP.querySelector('#cresc')?.getAttribute('transform')).toBe('translate(336, -419)')
    expect(start(behindP)).toBeGreaterThan(1700)
  })

  it('leaves the word under a hairpin too short to stand behind it', () => {
    const svg = page(
      `<g class="dynam"><use href="#E520" transform="translate(400, 2181) scale(0.72, 0.72)"/></g>` +
        `<g class="hairpin" id="h"><polyline points="1600,2200 400,2100 1600,2000"/></g>` +
        `<g class="dir" id="molto"><text x="400" y="2600" font-size="0px"><tspan font-size="400px">molto</tspan></text></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('#molto')?.getAttribute('transform')).toBeNull()
  })

  it('starts a hairpin after the words beside a dynamic', () => {
    const svg = page(
      `<g class="dynam"><text x="700" y="2181" text-anchor="middle"><tspan font-size="720px">p</tspan>\n            <tspan font-size="400px"> dolce</tspan></text></g>` +
        `<g class="hairpin" id="h"><polyline points="4000,2200 600,2100 4000,2000"/></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    const from = Number(svg.querySelector('#h polyline')?.getAttribute('points')?.split(/[ ,]/)[2])
    expect(from).toBeGreaterThan(1100)
    expect(from).toBeLessThan(1650)
  })

  it('moves a dynamic whose word reaches into the one before it', () => {
    const f = `<g class="dynam"><use href="#E522" transform="translate(400, 2181) scale(0.72, 0.72)"/></g>`
    const subito = (x: number) =>
      `<g class="dynam" id="sub"><text x="${x}" y="2181" text-anchor="middle"><tspan font-size="400px">sub. </tspan><tspan font-size="720px">p</tspan></text></g>`
    const placeOf = (x: number) => {
      const svg = page(f + subito(x))
      alignDynamicsLines(svg, 'serif')
      return Number(svg.querySelector('#sub text')?.getAttribute('x'))
    }
    expect(placeOf(900)).toBeGreaterThan(1000)
    expect(placeOf(900)).toBe(placeOf(950))
    expect(placeOf(3000)).toBe(3000)
  })

  it('closes a bracket right after the letter in it', () => {
    const svg = page(
      `<g class="dynam"><text x="700" y="2181"><tspan font-size="400px">(</tspan><tspan><tspan font-size="720px" letter-spacing="90px">f</tspan></tspan><tspan font-size="400px">)</tspan></text></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('[letter-spacing]')).toBeNull()
  })

  it('keeps a hairpin clear of the letters it runs into, at either end', () => {
    const svg = page(
      `<g class="hairpin" id="cresc"><polyline points="2100,2200 400,2100 2100,2000"/></g>` +
        `<g class="dynam"><use href="#E536" transform="translate(2000, 2181) scale(0.72, 0.72)"/></g>` +
        `<g class="hairpin" id="dim"><polyline points="2150,2200 3900,2100 2150,2000"/></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    const across = (id: string) =>
      [
        ...(svg.querySelector(`#${id} polyline`)?.getAttribute('points') ?? '').matchAll(
          /(\d+)[ ,]\d+/g,
        ),
      ].map((each) => Number(each[1]))
    expect(across('cresc')).toEqual([1928, 400, 1928])
    expect(across('dim')).toEqual([2507, 3900, 2507])
  })

  it('sinks a dynamic under a beam it would stand on, and the words under it with it', () => {
    const beam = `<g class="beam"><polygon points="300,2000 1500,1900 1500,1990 300,2090"/><polygon points="300,2140 1500,2040 1500,2130 300,2230"/></g>`
    const p = `<g class="dynam" id="p"><use href="#E520" transform="translate(300, 2150) scale(0.72, 0.72)"/></g>`
    const words = `<g class="dir" id="words"><text x="400" y="2500" font-size="0px"><tspan font-size="400px">dolce</tspan></text></g>`
    const down = (svg: SVGSVGElement, id: string) =>
      Number(
        /, (\d+)\)/.exec(svg.querySelector(`#${id}`)?.getAttribute('transform') ?? '')?.[1] ?? 0,
      )
    const svg = page(beam + p + words)
    alignDynamicsLines(svg, 'serif')
    expect(down(svg, 'p')).toBeGreaterThan(180)
    expect(down(svg, 'p')).toBeLessThan(400)
    expect(down(svg, 'words')).toBe(down(svg, 'p'))
    const clear = page(beam + p.replace('300, 2150', '1800, 2150'))
    alignDynamicsLines(clear, 'serif')
    expect(down(clear, 'p')).toBe(0)
    const over = page(beam + p.replace('300, 2150', '300, 1860'))
    alignDynamicsLines(over, 'serif')
    expect(down(over, 'p')).toBe(0)
  })

  it('leaves a dynamic the owner dragged where it was put', () => {
    const svg = page(
      `<g class="dynam" id="p" data-vo="-2"><use href="#E520" transform="translate(100, 2100) scale(0.72, 0.72)"/></g>` +
        `<g class="dynam" id="f"><use href="#E522" transform="translate(600, 2250) scale(0.72, 0.72)"/></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    expect(svg.querySelector('#p')?.getAttribute('transform')).toBeNull()
    expect(svg.querySelector('#f')?.getAttribute('transform')).toBeNull()
  })

  it('keeps marks more than 16 spaces apart on lines of their own, in whatever order written', () => {
    const dynamic = (id: string, x: number, y: number) =>
      `<g class="dynam" id="${id}"><use href="#E520" transform="translate(${x}, ${y}) scale(0.72, 0.72)"/></g>`
    const shiftOf = (x: number) => {
      const svg = page(dynamic('later', x, 2200) + dynamic('first', 100, 2100))
      alignDynamicsLines(svg, 'serif')
      return svg.querySelector('#first')?.getAttribute('transform')
    }
    expect(shiftOf(100 + 16 * 180)).toBe('translate(0, 100)')
    expect(shiftOf(101 + 16 * 180)).toBeNull()
  })
})

const sign = (code: string) =>
  `<tspan font-family="Bravura" font-size="720px" letter-spacing="90px">${code}</tspan>`
const words = (said: string) => `<tspan font-size="400px">${said}</tspan>`
const worded = (id: string, x: number, runs: string, more = '') =>
  `<g class="dynam" id="${id}" ${more}><text x="${x}" y="2181" text-anchor="middle" font-size="0px"><tspan class="text">${runs}</tspan></text></g>`
const acrossOf = (svg: SVGSVGElement, id: string) =>
  [
    ...(svg.querySelector(`#${id} polyline`)?.getAttribute('points') ?? '').matchAll(
      /(\d+)[ ,]\d+/g,
    ),
  ].map((each) => Number(each[1]))

it('leaves a dynamic on its beat when the words before it clear the last dynamic', () => {
  const svg = page(
    `<g class="dynam"><use href="#E522" transform="translate(400, 2181) scale(0.72, 0.72)"/></g>` +
      worded('p', 2400, words('sempre ') + sign('\uE520')),
  )
  alignDynamicsLines(svg, 'serif')
  expect(svg.querySelector('#p text')?.getAttribute('x')).toBe('2532')
  expect(svg.querySelector('#p [letter-spacing]')).toBeNull()
})

it('starts a hairpin after all the letters of a long dynamic', () => {
  const svg = page(
    `<g class="dynam"><use href="#E53B" transform="translate(400, 2181) scale(0.72, 0.72)"/></g>` +
      `<g class="hairpin" id="h"><polyline points="3900,2200 700,2100 3900,2000"/></g>`,
  )
  alignDynamicsLines(svg, 'serif')
  expect(acrossOf(svg, 'h')).toEqual([3900, 1166, 3900])
})

it('pulls the words of a dynamic back to the end of the staff, and its hairpin with them', () => {
  const svg = page(
    `<g class="hairpin" id="h"><polyline points="3600,2200 400,2100 3600,2000"/></g>` +
      worded('pp', 3800, sign('\uE52B') + words(' con sordina')),
  )
  alignDynamicsLines(svg, 'serif')
  const from = Number(svg.querySelector('#pp text')?.getAttribute('x'))
  expect(from).toBeLessThan(2400)
  expect(from).toBeGreaterThan(1000)
  expect(Math.max(...acrossOf(svg, 'h'))).toBeLessThan(from)
})

it('keeps the dynamics of two staves on lines of their own between them', () => {
  const named = (id: string, y: number) =>
    `<g class="dynam" id="${id}"><use href="#E520" transform="translate(400, ${y}) scale(0.72, 0.72)"/></g>`
  const svg = page(named('k-treble-0-2-dynamic', 2100) + named('k-bass-0-1-dynamic', 2700))
  const [upper, lower] = svg.querySelectorAll('g.staff')
  upper?.classList.add('of-treble')
  lower?.classList.add('of-bass')
  alignDynamicsLines(svg, 'serif')
  expect(svg.querySelector('g.dynam[transform]')).toBeNull()
})

it('starts a hairpin after the words of a dynamic moved by hand, unless it stands clear', () => {
  const startAt = (down: number) => {
    const svg = page(
      worded('p', 700, sign('\uE520') + words(' dolce'), 'data-vo="-1"').replace(
        'y="2181"',
        `y="${2181 + down}"`,
      ) + `<g class="hairpin" id="h"><polyline points="3900,2200 1000,2100 3900,2000"/></g>`,
    )
    alignDynamicsLines(svg, 'serif')
    return acrossOf(svg, 'h')[1]
  }
  expect(startAt(90)).toBeGreaterThan(1500)
  expect(startAt(1000)).toBe(1000)
})
