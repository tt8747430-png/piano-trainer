import '@/styles/index.css'
import { useRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { elementIn, elementsIn } from '../lib/elements'
import { PageFollowContext, usePageTurn, type PageTurner } from './page-turn'
import { PageTurn } from './PageTurn'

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

it('shows the next line while the last one plays, then turns to it where it stood', async () => {
  const screen = await render(<Sheet />)
  const view = screen.getByTestId('view').element()
  const [third, fourth] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)].slice(2)
  const layer = elementIn(view, '[data-slot="page-turn"]', HTMLElement)
  if (!third || !fourth) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()

  turner?.prepare(third, fourth)
  turner?.open(third)
  expect(layer?.hidden).toBe(false)
  expect(layer?.textContent).toBe('Line 4')
  expect(view.scrollTop).toBe(0)

  turner?.open(fourth)
  expect(fourth.getBoundingClientRect().top - view.getBoundingClientRect().top).toBe(12)
  await expect.poll(() => layer?.hidden, { timeout: 3000 }).toBe(true)
})

it('adds no styles to the page with the picture of the next line, which would restyle it all', async () => {
  const screen = await render(<Sheet />)
  const view = screen.getByTestId('view').element()
  const [third, fourth] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)].slice(2)
  if (!third || !fourth) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()
  fourth.insertAdjacentHTML(
    'beforeend',
    '<svg id="line-4"><style>#line-4 text { fill: rgb(1, 2, 3) }</style><text>Sign</text></svg>',
  )
  const styles = document.styleSheets.length

  turner?.prepare(third, fourth)
  const sign = elementIn(view, '[data-slot="page-turn"] text', SVGElement)
  if (!sign) throw new Error('no picture')
  expect(document.styleSheets.length).toBe(styles)
  expect(getComputedStyle(sign).fill).toBe('rgb(1, 2, 3)')
})

it('shows the line a repeat goes back to at the bottom while the top line plays', async () => {
  const screen = await render(<Sheet />)
  const view = screen.getByTestId('view').element()
  const [, second, , , , sixth] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  const slip = elementIn(view, '[data-slot="page-turn"] > div', HTMLElement)
  if (!second || !sixth || !slip) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()
  view.scrollTop = 488

  turner?.prepare(sixth, second)
  expect(slip.textContent).toBe('Line 2')
  await expect
    .poll(() => view.getBoundingClientRect().bottom - slip.getBoundingClientRect().bottom)
    .toBe(0)

  turner?.open(second)
  expect(second.getBoundingClientRect().top - view.getBoundingClientRect().top).toBe(12)
})

it('scrolls the line being played to the top, with no page turn, when that is chosen', async () => {
  const screen = await render(
    <PageFollowContext value="scroll">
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

it('shows the start of the next line over what was played, where only one line fits', async () => {
  const screen = await render(<Sheet height={130} />)
  const view = screen.getByTestId('view').element()
  const [first, second] = [...elementsIn(view, SLOT_HOOK.is('sheet-system'), HTMLElement)]
  const layer = elementIn(view, '[data-slot="page-turn"]', HTMLElement)
  const slip = elementIn(view, '[data-slot="page-turn"] > div', HTMLElement)
  if (!first || !second || !layer || !slip) throw new Error('no lines')
  await expect.poll(() => turner).not.toBeNull()

  turner?.open(first)
  turner?.prepare(first, second)
  turner?.pass(0.3)
  expect(layer.hidden).toBe(true)
  turner?.pass(0.7)
  expect(layer.hidden).toBe(false)
  expect(slip.textContent).toBe('Line 2')
  const line = first.getBoundingClientRect()
  await expect
    .poll(() => slip.getBoundingClientRect().right)
    .toBeLessThan(line.left + 0.6 * line.width)

  turner?.open(second)
  expect(layer.hidden).toBe(true)
  expect(second.getBoundingClientRect().top - view.getBoundingClientRect().top).toBe(12)
})
