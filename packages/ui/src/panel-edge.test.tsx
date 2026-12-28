import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { PanelEdge } from './PanelEdge'
import { PanelMemoryContext } from './panel-memory'

const open = async (side: 'left' | 'right' | 'top', kept?: number) => {
  const remember = vi.fn()
  const onFold = vi.fn()
  await render(
    <PanelMemoryContext value={{ hidden: [], hide: () => undefined, sizeOf: () => kept, remember }}>
      <div style={{ position: 'fixed', inset: 200 }}>
        <PanelEdge
          panel="test"
          side={side}
          label="Panel size"
          start={350}
          least={280}
          most={520}
          onFold={onFold}
        />
      </div>
    </PanelMemoryContext>,
  )
  const edge = page.getByRole('separator', { name: 'Panel size' })
  const drag = (x: number, y = 0) => {
    const point = (type: string, clientX: number, clientY: number) =>
      edge
        .element()
        .dispatchEvent(
          new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX, clientY }),
        )
    vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined)
    point('pointerdown', 400, 400)
    point('pointermove', 400 + x, 400 + y)
    point('pointerup', 400 + x, 400 + y)
  }
  const size = () => document.documentElement.style.getPropertyValue('--panel-test')
  return { edge, drag, size, remember, onFold }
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
  expect(panel.onFold).toHaveBeenCalledOnce()
})
