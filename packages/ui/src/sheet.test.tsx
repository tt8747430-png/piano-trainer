import { useLayoutEffect, useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PanelMemoryContext } from './panel-memory'
import { sizedBy } from './panel-size'
import type { PanelPlace } from './rail-panel'
import { Sheet } from './Sheet'

await allLocalesReady()

function TwoPages() {
  const [inner, setInner] = useState(false)
  return (
    <Sheet
      open
      onOpenChange={() => {}}
      title={inner ? 'Audio' : 'Options'}
      back={inner ? { onClick: () => setInner(false) } : undefined}
    >
      <p>{inner ? 'Top of Audio' : 'Top of Options'}</p>
      <div style={{ height: 1500 }} />
      {inner ? null : <button onClick={() => setInner(true)}>Open Audio</button>}
      <div style={{ height: 200 }} />
    </Sheet>
  )
}

it('opens an inner page at its top and goes back to where the first page was', async () => {
  await render(<TwoPages />)
  const open = page.getByRole('button', { name: 'Open Audio' })
  open.element().scrollIntoView({ block: 'center' })
  await expect.element(open).toBeInViewport()
  await open.click()
  await expect.element(page.getByText('Top of Audio')).toBeInViewport()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect.element(open).toBeInViewport()
})

function PageWithPanels() {
  const [shown, setShown] = useState<'setup' | 'piano' | null>(null)
  const panel = (name: 'setup' | 'piano') => (
    <Sheet
      laptop="side"
      open={shown === name}
      onOpenChange={(open) => setShown(open ? name : null)}
      title={name}
    >
      <p>{`Inside ${name}`}</p>
    </Sheet>
  )
  return (
    <main {...sizedBy('side')} className="pr-page-toolbar" style={{ height: 400 }}>
      <button onClick={() => setShown('setup')}>Open setup</button>
      <button>Tap</button>
      <p data-testid="page">The page</p>
      {panel('setup')}
      {panel('piano')}
    </main>
  )
}

function TwoOwnPanels() {
  const [setup, setSetup] = useState(true)
  const [piano, setPiano] = useState(false)
  return (
    <>
      <button onClick={() => setPiano(true)}>Open piano</button>
      <Sheet laptop="side" open={setup} onOpenChange={setSetup} title="Setup">
        Inside setup
      </Sheet>
      <Sheet laptop="side" open={piano} onOpenChange={setPiano} title="Piano">
        Inside piano
      </Sheet>
    </>
  )
}

const atSize = async (width: number, height: number, check: () => Promise<void>) => {
  const was = { width: window.innerWidth, height: window.innerHeight }
  await page.viewport(width, height)
  try {
    await check()
  } finally {
    await page.viewport(was.width, was.height)
  }
}

it('stands beside the page on a wide laptop until the empty page is pressed', () =>
  atSize(1440, 900, async () => {
    await render(<PageWithPanels />)
    await page.getByRole('button', { name: 'Open setup' }).click()
    const panel = page.getByRole('dialog', { name: 'setup' })
    await expect.element(panel).toBeInViewport()
    await expect
      .poll(() => page.getByTestId('page').element().getBoundingClientRect().right)
      .toBeLessThanOrEqual(1440 - 352)
    await page.getByRole('button', { name: 'Tap' }).click()
    await expect.element(panel).toBeInViewport()
    await page.getByTestId('page').click()
    await expect.element(panel).not.toBeInTheDocument()
    await expect
      .poll(() => page.getByTestId('page').element().getBoundingClientRect().right)
      .toBeGreaterThan(1440 - 352)
  }))

it('shows one side panel at a time', () =>
  atSize(1440, 900, async () => {
    await render(<TwoOwnPanels />)
    await page.getByRole('button', { name: 'Open piano' }).click()
    await expect.element(page.getByText('Inside piano')).toBeInViewport()
    await expect.element(page.getByText('Inside setup')).not.toBeInTheDocument()
  }))

it('rises from the bottom on a phone', () =>
  atSize(390, 800, async () => {
    await render(<PageWithPanels />)
    await page.getByRole('button', { name: 'Open setup' }).click()
    const panel = page.getByRole('dialog', { name: 'setup' })
    await expect.poll(() => panel.element().getBoundingClientRect().width).toBe(390)
    await expect.element(panel.getByRole('button', { name: 'Done' })).toBeInViewport()
  }))

function SheetOverSheet({ under, above }: { under: number; above: number }) {
  const [inner, setInner] = useState(false)
  return (
    <Sheet open onOpenChange={() => {}} title="Transpose">
      <div style={{ height: under }} />
      <button onClick={() => setInner(true)}>Choose key</button>
      <Sheet open={inner} onOpenChange={setInner} title="Key">
        <div style={{ height: above }} />
        <button onClick={() => setInner(false)}>Choose E flat</button>
      </Sheet>
    </Sheet>
  )
}

it.each([
  { above: 'taller', heights: { under: 0, above: 400 } },
  { above: 'shorter', heights: { under: 400, above: 0 } },
])(
  'is as high as a $above sheet above it, and returns to its own height when that closes',
  ({ heights }) =>
    atSize(390, 800, async () => {
      await render(<SheetOverSheet {...heights} />)
      const heightOf = (name: string) =>
        page.getByRole('dialog', { name, includeHidden: true }).element().clientHeight
      const own = heightOf('Transpose')
      await page.getByRole('button', { name: 'Choose key' }).click()
      await expect.poll(() => heightOf('Transpose') - heightOf('Key')).toBe(0)
      expect(heightOf('Transpose')).not.toBe(own)
      await page.getByRole('button', { name: 'Choose E flat' }).click()
      await expect.poll(() => heightOf('Transpose')).toBe(own)
    }),
)

function SettingsThatGo() {
  const [open, setOpen] = useState(false)
  const [word, setWord] = useState('')
  const [hands, setHands] = useState(true)
  return (
    <main>
      <button onClick={() => setOpen(true)}>Open it</button>
      <Sheet laptop="popover" open={open} onOpenChange={setOpen} title="Piano">
        <input aria-label="Search" value={word} onChange={(event) => setWord(event.target.value)} />
        <button onClick={() => setHands(false)}>2D</button>
        {hands && word === '' ? <div style={{ height: 200 }} /> : null}
      </Sheet>
    </main>
  )
}

it('keeps its height while a search is typed, and takes that of what is left after a choice', () =>
  atSize(1280, 800, async () => {
    await render(<SettingsThatGo />)
    await page.getByRole('button', { name: 'Open it' }).click()
    const popover = page.getByRole('dialog', { name: 'Piano' })
    await expect.element(popover).toBeVisible()
    const height = () => popover.element().clientHeight
    const full = height()
    await page.getByRole('textbox', { name: 'Search' }).fill('no')
    await expect.poll(height).toBe(full)
    await page.getByRole('textbox', { name: 'Search' }).fill('')
    await page.getByRole('button', { name: '2D' }).click()
    await expect.poll(height).toBeLessThan(full - 150)
  }))

function OpenedFromAMenu() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button>Before</button>
      <button onClick={() => setOpen(true)}>Open it</button>
      <Sheet laptop="popover" open={open} onOpenChange={setOpen} title="Places">
        <button>First</button>
        <button>Last</button>
      </Sheet>
    </main>
  )
}

it('keeps Tab inside, and gives the focus back when it closes', async () => {
  await render(<OpenedFromAMenu />)
  const opener = page.getByRole('button', { name: 'Open it' })
  await opener.click()
  const sheet = page.getByRole('dialog', { name: 'Places' })
  await expect.element(sheet).toBeVisible()
  for (let step = 0; step < 6; step++) {
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => sheet.element().contains(document.activeElement)).toBe(true)
  }
  await userEvent.keyboard('{Escape}')
  await expect.element(opener).toHaveFocus()
})

it('takes the focus itself when it has no field, so its Close is not ringed', async () => {
  await render(
    <Sheet open title="Setup" dismiss="close">
      <button>Key</button>
    </Sheet>,
  )
  await expect.element(page.getByRole('dialog', { name: 'Setup' })).toHaveFocus()
})

it.each(['side', 'popover', 'bottom'] as const)(
  'keeps the form it opened in while the window is resized: %s',
  (laptop) =>
    atSize(1440, 900, async () => {
      await render(
        <Sheet laptop={laptop} open onOpenChange={() => {}} title="Setup">
          Inside setup
        </Sheet>,
      )
      const sheet = page.getByRole('dialog', { name: 'Setup' })
      const direction = () => sheet.element().getAttribute('data-swipe-direction')
      const opened = direction()
      await page.viewport(800, 900)
      await new Promise((resolve) => setTimeout(resolve, 500))
      expect(direction()).toBe(opened)
      expect(opened).toBe({ side: 'right', popover: null, bottom: 'down' }[laptop])
    }),
)

function roomBeside() {
  const page = document.createElement('div')
  Object.entries(sizedBy('side')).forEach(([name, value]) => page.setAttribute(name, value))
  document.body.append(page)
  const room = getComputedStyle(page).getPropertyValue('--side-panel')
  page.remove()
  return room
}

function PageBesidePanel({ open, onRoom }: { open: boolean; onRoom: (room: string) => void }) {
  useLayoutEffect(() => {
    onRoom(roomBeside())
  })
  return (
    <Sheet laptop="side" open={open} onOpenChange={() => {}} title="Setup">
      <p>Tempo</p>
    </Sheet>
  )
}

it('gives a side panel its room before the page first measures itself', async () => {
  const size = { width: window.innerWidth, height: window.innerHeight }
  await page.viewport(1300, 800)
  const rooms: string[] = []
  const onRoom = (room: string) => rooms.push(room)
  try {
    const screen = await render(<PageBesidePanel open onRoom={onRoom} />)
    await expect.element(page.getByText('Tempo')).toBeVisible()
    expect(rooms[0]).toBe('352px')
    const panel = page.getByRole('dialog', { name: 'Setup' }).element()
    expect(panel.getBoundingClientRect().width).toBe(352)
    await screen.rerender(<PageBesidePanel open={false} onRoom={onRoom} />)
    await expect.poll(roomBeside).toBe('')
  } finally {
    await page.viewport(size.width, size.height)
  }
})

function SidePanelKept() {
  const [sizes, setSizes] = useState<Record<string, number>>({})
  const [places, setPlaces] = useState<Record<string, PanelPlace>>({})
  return (
    <PanelMemoryContext
      value={{
        hidden: [],
        hide: () => undefined,
        sizeOf: (panel) => sizes[panel],
        remember: (panel, size) => setSizes({ ...sizes, [panel]: size }),
        windowOf: (panel) => places[panel],
        place: (panel, place) => setPlaces({ ...places, [panel]: place }),
      }}
    >
      <Sheet laptop="side" open onOpenChange={() => {}} title="Setup">
        <p>Tempo</p>
      </Sheet>
    </PanelMemoryContext>
  )
}

it('lets a side panel be widened, floated, moved and docked again', async () => {
  const size = { width: window.innerWidth, height: window.innerHeight }
  await page.viewport(1300, 800)
  try {
    await render(<SidePanelKept />)
    const panel = page.getByRole('dialog', { name: 'Setup' })
    await expect.element(panel).toBeVisible()
    const box = () => panel.element().getBoundingClientRect()
    const room = roomBeside
    const edge = page.getByRole('separator', { name: 'Panel width' })
    edge.element().focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    await expect.poll(() => box().width).toBe(384)
    expect(box().right).toBe(1300)

    await page.getByRole('button', { name: 'Float' }).click()
    await expect.poll(() => [box().right, box().top, room()]).toEqual([1268, 88, ''])
    await userEvent.dragAndDrop(page.getByRole('heading', { name: 'Setup' }), document.body, {
      targetPosition: { x: 400, y: 300 },
    })
    await expect.poll(() => box().right).toBeLessThan(1100)
    await expect.element(panel).toBeVisible()

    await page.getByRole('button', { name: 'Dock right' }).click()
    await expect.poll(() => [box().right, box().height]).toEqual([1300, 800])
    expect(room()).not.toBe('')
  } finally {
    await page.viewport(size.width, size.height)
  }
})

it('keeps a long title clear of the button beside it on a phone', () =>
  atSize(402, 874, async () => {
    await render(
      <Sheet open onOpenChange={() => {}} title="Новая последовательность">
        <p>Under</p>
      </Sheet>,
    )
    const title = page.getByRole('heading', { name: 'Новая последовательность' }).element()
    const button = page.getByRole('button', { name: 'Done' }).element()
    button.textContent = 'Отменить'
    const { left } = button.getBoundingClientRect()
    expect(left - title.getBoundingClientRect().right).toBeGreaterThanOrEqual(0)
  }))
