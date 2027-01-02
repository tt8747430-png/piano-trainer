import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { PanelEdge } from './PanelEdge'
import { PanelMemoryContext } from './panel-memory'
import { sizedBy } from './panel-size'

const Shown = ({
  side,
  folds,
}: {
  side: 'left' | 'right' | 'top'
  folds: (on: boolean) => void
}) => {
  const [folded, setFolded] = useState(false)
  return (
    <div key={String(folded)} style={{ position: 'fixed', inset: 200 }}>
      <div
        {...sizedBy('test')}
        data-testid="panel"
        style={{ width: 'var(--live-test, var(--panel-test))' }}
      />
      <PanelEdge
        panel="test"
        side={side}
        label="Panel size"
        start={350}
        least={280}
        most={520}
        folded={folded}
        onFold={(next) => {
          folds(next)
          setFolded(next)
        }}
      />
    </div>
  )
}

const open = async (side: 'left' | 'right' | 'top', kept?: number) => {
  let size = kept
  const remember = vi.fn((_: string, next: number) => {
    size = next
  })
  const onFold = vi.fn()
  await render(
    <PanelMemoryContext
      value={{
        hidden: [],
        hide: () => undefined,
        sizeOf: () => size,
        remember,
        windowOf: () => undefined,
        place: () => undefined,
      }}
    >
      <Shown side={side} folds={onFold} />
    </PanelMemoryContext>,
  )
  const edge = page.getByRole('separator', { name: 'Panel size' })
  const point = (type: string, x: number, y = 0, pointerId = 1) =>
    (type === 'pointerdown' ? edge.element() : window).dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId,
        button: 0,
        clientX: 400 + x,
        clientY: 400 + y,
      }),
    )
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined)
  const drag = (x: number, y = 0) => {
    point('pointerdown', 0)
    point('pointermove', x, y)
    point('pointerup', x, y)
  }
  const shown = () => getComputedStyle(page.getByTestId('panel').element()).width
  return { edge, point, drag, size: shown, remember, onFold }
}

it.each([
  { side: 'right', x: 60, y: 0, size: '410px' },
  { side: 'left', x: -60, y: 0, size: '410px' },
  { side: 'top', x: 0, y: -60, size: '410px' },
  { side: 'right', x: 900, y: 0, size: '520px' },
  { side: 'right', x: -100, y: 0, size: '280px' },
] as const)('dragged by $x, $y from its $side the panel is $size', async ({ side, x, y, size }) => {
  const panel = await open(side)
  panel.drag(x, y)
  await expect.poll(panel.size).toBe(size)
  await expect.poll(() => panel.remember.mock.lastCall).toEqual(['test', parseInt(size)])
  expect(panel.onFold).not.toHaveBeenCalled()
})

it('folds when dragged far below its least size, and keeps the size it had', async () => {
  const panel = await open('right', 400)
  panel.drag(-300)
  await expect.poll(() => panel.onFold.mock.calls.length).toBe(1)
  await expect.poll(panel.size).toBe('400px')
  expect(panel.remember).not.toHaveBeenCalled()
})

it('is sized with the keys and set back with a double click', async () => {
  const panel = await open('right', 400)
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(panel.size).toBe('416px')
  await userEvent.keyboard('{End}')
  await expect.poll(panel.size).toBe('520px')
  await userEvent.keyboard('{Home}')
  await expect.poll(panel.size).toBe('280px')
  await userEvent.dblClick(panel.edge)
  await expect.poll(panel.size).toBe('350px')
  await userEvent.keyboard('{Enter}')
  expect(panel.onFold.mock.calls).toEqual([[true]])
})

it('catches at its usual size when it passes near it', async () => {
  const panel = await open('right', 400)
  panel.drag(-45)
  await expect.poll(panel.size).toBe('350px')
})

it('folds and opens again within one drag', async () => {
  const panel = await open('right', 400)
  panel.point('pointerdown', 0)
  panel.point('pointermove', -300)
  await expect.element(panel.edge).toHaveAttribute('aria-valuenow', '0')
  panel.point('pointermove', -90)
  panel.point('pointerup', -90)
  await expect.element(panel.edge).toHaveAttribute('aria-valuenow', '310')
  expect(panel.onFold.mock.calls).toEqual([[true], [false]])
})

it('opens when its folded edge is pulled out', async () => {
  const panel = await open('right', 400)
  panel.drag(-300)
  await expect.element(panel.edge).toHaveAttribute('aria-valuenow', '0')
  panel.drag(100)
  await expect.element(panel.edge).toHaveAttribute('aria-valuenow', '0')
  panel.drag(300)
  await expect.element(panel.edge).toHaveAttribute('aria-valuenow', '300')
})

it('goes back to where it was with Escape', async () => {
  const panel = await open('right', 400)
  panel.point('pointerdown', 0)
  panel.point('pointermove', 80)
  await expect.poll(panel.size).toBe('480px')
  await userEvent.keyboard('{Escape}')
  await expect.poll(panel.size).toBe('400px')
  expect(panel.remember).not.toHaveBeenCalled()
})

it('goes back to where it was when the drag is broken off', async () => {
  const panel = await open('right', 400)
  panel.point('pointerdown', 0)
  panel.point('pointermove', 80)
  await expect.poll(panel.size).toBe('480px')
  panel.point('pointercancel', 80)
  await expect.poll(panel.size).toBe('400px')
  expect(panel.remember).not.toHaveBeenCalled()
})

it('follows only the finger that took it', async () => {
  const panel = await open('right', 400)
  panel.point('pointerdown', 0)
  panel.point('pointermove', 40)
  panel.point('pointerdown', 0, 0, 2)
  panel.point('pointermove', -90, 0, 2)
  panel.point('pointerup', -90, 0, 2)
  panel.point('pointermove', 60)
  panel.point('pointerup', 60)
  await expect.poll(panel.size).toBe('460px')
  expect(panel.remember.mock.calls).toEqual([['test', 460]])
})

it('sizes only what it sizes while it is dragged, and keeps the size for the page at the end', async () => {
  const panel = await open('right', 400)
  const ofPage = () =>
    getComputedStyle(page.getByTestId('panel').element()).getPropertyValue('--panel-test')
  panel.point('pointerdown', 0)
  panel.point('pointermove', 80)
  await expect.poll(panel.size).toBe('480px')
  expect(ofPage()).toBe('400px')
  panel.point('pointerup', 80)
  await expect.poll(ofPage).toBe('480px')
  expect(panel.size()).toBe('480px')
})
