import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ShortcutsProvider } from '@/shared/lib/shortcuts'
import { stubBox } from '@/shared/test/layout'
import { stubResizeObserver } from '@/shared/test/resize'
import { useCanvasReveal } from './canvas-reveal'
import { CanvasZoomHost, type CanvasZoom } from './canvas-zoom'
import { PageCanvas } from './PageCanvas'
import { SheetToolsContext } from './sheet-tools'

function placed(region: HTMLElement) {
  const pages = region.firstElementChild as HTMLElement
  const [, x = '0', y = '0', zoom = '1'] =
    /translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(pages.style.transform) ?? []
  return { x: Number(x), y: Number(y), zoom: Number(zoom) }
}

function RevealedLine() {
  const reveal = useCanvasReveal()
  const line = useRef<HTMLDivElement>(null)
  const brought = useRef(false)
  useEffect(() => {
    if (!line.current || !reveal || brought.current) return
    brought.current = true
    reveal(line.current)
  }, [reveal])
  return <div ref={line} data-slot="sheet-line" data-testid="line" />
}

const canvas = (onClick = vi.fn()) => {
  render(
    <PageCanvas column={794}>
      <button type="button" onClick={onClick}>
        Bar 1
      </button>
    </PageCanvas>,
  )
  return screen.getByRole('region', { name: /^Pages/ })
}

const zoomed = () => {
  const host = vi.fn<(zoom: CanvasZoom | null) => void>()
  render(
    <ShortcutsProvider mac={false}>
      <CanvasZoomHost value={host}>
        <PageCanvas column={794}>
          <span />
        </PageCanvas>
      </CanvasZoomHost>
    </ShortcutsProvider>,
  )
  return {
    region: screen.getByRole('region', { name: /^Pages/ }),
    percent: () => host.mock.lastCall?.[0]?.percent,
  }
}

describe('PageCanvas', () => {
  it('draws no zoom of its own over the pages, and never puts a tap under a drag (R74, ADR 0115)', () => {
    const onClick = vi.fn()
    canvas(onClick)
    expect(screen.queryByRole('button', { name: 'Zoom in' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-slot="sheet-pill"]')).not.toBeInTheDocument()
    const bar = screen.getByRole('button', { name: 'Bar 1' })
    fireEvent.pointerDown(bar, { button: 0, pointerId: 1, clientX: 10, clientY: 10 })
    fireEvent.pointerUp(bar, { pointerId: 1, clientX: 10, clientY: 10 })
    fireEvent.click(bar)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('holds the sheet’s own tools in the one pill, and its zoom nowhere in it', () => {
    render(
      <SheetToolsContext value={<button type="button">Layout</button>}>
        <PageCanvas column={794}>
          <span />
        </PageCanvas>
      </SheetToolsContext>,
    )
    const pill = document.querySelector('[data-slot="sheet-pill"]')
    expect(
      [...(pill?.querySelectorAll('button') ?? [])].map((b) => b.ariaLabel ?? b.textContent),
    ).toEqual(['Layout'])
  })

  it('stands the sheet’s pill at the foot’s right, clear of what floats over the canvas (R31-E)', () => {
    render(
      <SheetToolsContext value={<button type="button">Layout</button>}>
        <PageCanvas column={794} covered={{ right: 320, bottom: 140 }}>
          <span />
        </PageCanvas>
      </SheetToolsContext>,
    )
    const controls = screen
      .getByRole('region', { name: /^Pages/ })
      .querySelector<HTMLElement>('[data-slot="sheet-pill"]')
    expect(controls?.style.right).toBe('328px')
    expect(controls?.style.bottom).toBe('148px')
    expect(controls?.style.top).toBe('')
  })

  it('zooms in and out by its keys through the board’s stops, telling the toolbar how far', async () => {
    stubResizeObserver({ width: 804, height: 305 })
    const user = userEvent.setup()
    const { percent } = zoomed()
    await act(async () => {})
    expect(percent()).toBe(100)
    await user.keyboard('{Control>}[Equal]{/Control}')
    expect(percent()).toBe(125)
    await user.keyboard('{Control>}[Minus]{/Control}')
    expect(percent()).toBe(100)
    await user.keyboard('{Control>}[Equal]{/Control}{Control>}[Digit0]{/Control}')
    expect(percent()).toBe(100)
  })

  it('zooms with Ctrl and the wheel, and moves with the wheel alone', () => {
    const { region, percent } = zoomed()
    fireEvent.wheel(region, { deltaY: -600, ctrlKey: true })
    expect(percent()).toBe(200)
    fireEvent.wheel(region, { deltaY: 100 })
    expect(percent()).toBe(200)
  })

  it('moves when dragged by a touch, though the touch is captured by what it lands on', () => {
    const region = canvas()
    const bar = screen.getByRole('button', { name: 'Bar 1' })
    bar.hasPointerCapture = () => true
    region.setPointerCapture = vi.fn()
    const pages = region.firstElementChild as HTMLElement
    fireEvent.pointerDown(bar, { pointerId: 1, clientX: 100, clientY: 100, button: 0 })
    fireEvent.pointerMove(bar, { pointerId: 1, clientX: 140, clientY: 160 })
    expect(pages.style.transform).toMatch(/^translate\(/)
  })

  it('leaves a grip’s drag to the grip', () => {
    render(
      <PageCanvas column={794}>
        <div data-grip>grip</div>
      </PageCanvas>,
    )
    const region = screen.getByRole('region', { name: /^Pages/ })
    const pages = region.firstElementChild as HTMLElement
    const grip = screen.getByText('grip')
    fireEvent.pointerDown(grip, { pointerId: 1, clientX: 100, clientY: 100, button: 0 })
    fireEvent.pointerMove(grip, { pointerId: 1, clientX: 140, clientY: 160 })
    expect(pages.style.transform).toBe('')
  })

  it('fits the pages in the room what floats over its right edge leaves (a palette beside them)', async () => {
    stubResizeObserver({ width: 804, height: 305 })
    render(
      <PageCanvas column={794} covered={{ right: 320 }}>
        <p>Page 1</p>
      </PageCanvas>,
    )
    const region = screen.getByRole('region', { name: /^Pages/ })
    await act(async () => {})
    expect(placed(region).zoom).toBeCloseTo((484 - 32) / 794, 3)
  })

  it('fits the pages no larger than shows a whole line in the screen’s height', async () => {
    stubResizeObserver({ width: 804, height: 179 })
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200)
    render(
      <PageCanvas column={794}>
        <div data-slot="sheet-line" />
      </PageCanvas>,
    )
    const region = screen.getByRole('region', { name: /^Pages/ })
    await act(async () => {})
    expect(placed(region).zoom).toBeCloseTo((179 - 32) / 200, 3)
  })

  it('keeps the line brought into sight in sight as the pages are fitted', async () => {
    stubResizeObserver({ width: 804, height: 305 })
    render(
      <PageCanvas column={794}>
        <RevealedLine />
      </PageCanvas>,
    )
    const region = screen.getByRole('region', { name: /^Pages/ })
    stubBox(screen.getByTestId('line'), { top: 700, width: 700, height: 200 })
    stubBox(region.firstElementChild as HTMLElement, { top: 0, width: 842, height: 1200 })
    await act(async () => {})
    expect(placed(region).y).toBeLessThan(0)
  })

  it('fits the pages with their first line in sight where none was brought there (a short screen)', async () => {
    stubResizeObserver({ width: 804, height: 179 })
    render(
      <PageCanvas column={794}>
        <h1>Morning</h1>
        <div data-slot="sheet-line" data-testid="line" />
      </PageCanvas>,
    )
    const region = screen.getByRole('region', { name: /^Pages/ })
    stubBox(screen.getByTestId('line'), { top: 150, width: 700, height: 120 })
    stubBox(region.firstElementChild as HTMLElement, { top: 0, width: 842, height: 1200 })
    await act(async () => {})
    expect(placed(region).y).toBeLessThan(0)
  })

  it('lets a click reach what it holds', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    canvas(onClick)
    await user.click(screen.getByRole('button', { name: 'Bar 1' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
