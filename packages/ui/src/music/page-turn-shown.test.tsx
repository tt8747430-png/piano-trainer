import { useRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { elementIn, elementsIn } from '../lib/elements'
import { usePageTurn, type PageTurner } from './page-turn'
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

function Sheet() {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} data-testid="view" style={{ height: 320, overflowY: 'auto' }}>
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
