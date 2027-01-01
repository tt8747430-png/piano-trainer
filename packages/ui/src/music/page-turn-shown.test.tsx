import '@/styles/index.css'
import { useRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { elementIn, elementsIn } from '../lib/elements'
import { PageFollowContext, usePageTurn, type PageTurner } from './page-turn'
import { PageTurn } from './PageTurn'
import type { ScoreLayout } from './score/layout'
import { Playhead } from './score/Playhead'
import './score/score.css'

let turner: PageTurner | null = null

function Lines() {
  const made = usePageTurn()
  return (
    <div
      ref={() => {
        turner = made
      }}
    >
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
        <div key={n} {...SLOT_HOOK.on('sheet-system')} style={{ height: 100 }}>
          Line {n}
        </div>
      ))}
    </div>
  )
}

function Sheet({ height = 320 }: { height?: number }) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} data-testid="view" style={{ height, overflowY: 'auto' }}>
      <PageTurn view={box}>
        <Lines />
      </PageTurn>
    </div>
  )
}

it('moves the page so that the next line follows the one that begins, and covers nothing', async () => {
  const screen = await render(<Sheet />)
  const view = screen.getByTestId('view').element()
  const [third, fourth] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)].slice(2)
  const layer = elementIn(view, '[data-slot="page-turn"]', HTMLElement)
  if (!third || !fourth || !layer) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()

  turner?.open(third)
  turner?.prepare(third, fourth)
  const top = view.getBoundingClientRect().top
  await expect
    .poll(() => Math.round(third.getBoundingClientRect().top - top), { timeout: 3000 })
    .toBe(12)
  expect(fourth.getBoundingClientRect().bottom).toBeLessThan(view.getBoundingClientRect().bottom)
  expect(layer.hidden).toBe(true)
})

it('adds no styles to the page with the picture of the next line, which would restyle it all', async () => {
  const screen = await render(<Sheet height={180} />)
  const view = screen.getByTestId('view').element()
  const [first, second] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  if (!first || !second) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()
  second.insertAdjacentHTML(
    'beforeend',
    '<svg id="line-2"><style>#line-2 text { fill: rgb(1, 2, 3) }</style><text>Sign</text></svg>',
  )
  const styles = document.styleSheets.length

  turner?.prepare(first, second)
  const sign = elementIn(view, '[data-slot="page-turn"] text', SVGElement)
  if (!sign) throw new Error('no picture')
  expect(document.styleSheets.length).toBe(styles)
  expect(getComputedStyle(sign).fill).toBe('rgb(1, 2, 3)')
})

it('draws the staff lines of the small copy a whole number of screen pixels wide', async () => {
  const screen = await render(<Sheet height={180} />)
  const view = screen.getByTestId('view').element()
  const [first, second] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  if (!first || !second) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()
  second.insertAdjacentHTML(
    'beforeend',
    '<div data-slot="score"><svg width="100" height="50"><svg class="definition-scale" viewBox="0 0 1000 500"><g class="staff"><path d="M0 100 L900 100" stroke-width="13" /></g></svg></svg></div>',
  )
  turner?.prepare(first, second)
  const line = elementIn(view, '[data-slot="page-turn"] g.staff > path', SVGPathElement)
  const scale = line?.getScreenCTM()?.d
  if (!line || scale === undefined) throw new Error('no picture')
  expect(scale).toBeLessThan(0.1)
  expect(line.getBBox().height * scale * window.devicePixelRatio).toBeCloseTo(1, 2)
})

it('scrolls the line being played to the top, with no page turn, when that is chosen', async () => {
  const screen = await render(
    <PageFollowContext value={{ follow: 'scroll', nextLine: false }}>
      <Sheet />
    </PageFollowContext>,
  )
  const view = screen.getByTestId('view').element()
  const [first, second, third] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  const layer = elementIn(view, '[data-slot="page-turn"]', HTMLElement)
  if (!first || !second || !third) throw new Error('no lines')
  const top = (line: HTMLElement) =>
    line.getBoundingClientRect().top - view.getBoundingClientRect().top
  await expect.poll(() => turner).not.toBeNull()

  turner?.open(first)
  turner?.open(second)
  expect(view.scrollTop).toBe(0)

  turner?.open(third)
  turner?.prepare(third, second)
  expect(layer?.hidden).toBe(true)
  await expect.poll(() => Math.round(top(third)), { timeout: 3000 }).toBe(12)
})

it('shows a small copy of the next line under the one being played, where only one line fits', async () => {
  const screen = await render(<Sheet height={180} />)
  const view = screen.getByTestId('view').element()
  const [first, second] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  const layer = elementIn(view, '[data-slot="page-turn"]', HTMLElement)
  const strip = elementIn(view, '[data-slot="page-turn"] > div', HTMLElement)
  if (!first || !second || !layer || !strip) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()

  turner?.open(first)
  turner?.prepare(first, second)
  expect(layer.hidden).toBe(false)
  expect(strip.textContent).toContain('Line 2')
  turner?.open(first)
  expect(layer.hidden).toBe(false)
  await expect
    .poll(() => strip.getBoundingClientRect().top)
    .toBeGreaterThanOrEqual(first.getBoundingClientRect().bottom)
  expect(strip.getBoundingClientRect().top).toBeLessThanOrEqual(second.getBoundingClientRect().top)

  turner?.open(second)
  expect(layer.hidden).toBe(true)
  await expect
    .poll(() => Math.round(second.getBoundingClientRect().top - view.getBoundingClientRect().top), {
      timeout: 3000,
    })
    .toBe(12)
})

const ONE_BAR: ScoreLayout = {
  width: 200,
  height: 100,
  staffTop: 20,
  staffBottom: 80,
  measures: [{ startTick: 0, ticks: 4, x: 0, width: 200, notes: 1 }],
  staves: {},
  onsets: [],
}

function PlayedLines({ playing }: { playing: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} data-testid="view" style={{ height: 180, overflowY: 'auto' }}>
      <PageTurn view={box}>
        <div {...SLOT_HOOK.on('sheet-system')} style={{ height: 100, position: 'relative' }}>
          {playing ? (
            <Playhead layout={ONE_BAR} tick={0} playing nextLine={() => next.current} />
          ) : null}
        </div>
        <div ref={next} {...SLOT_HOOK.on('sheet-system')} style={{ height: 100 }}>
          Line 2
        </div>
      </PageTurn>
    </div>
  )
}

it('takes the next line away with the playhead when a recording ends', async () => {
  const screen = await render(<PlayedLines playing />)
  const layer = elementIn(
    screen.getByTestId('view').element(),
    '[data-slot="page-turn"]',
    HTMLElement,
  )
  await expect.poll(() => layer?.hidden).toBe(false)
  await screen.rerender(<PlayedLines playing={false} />)
  await expect.poll(() => layer?.hidden).toBe(true)
})
