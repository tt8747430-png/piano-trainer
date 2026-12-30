import { Eye, Piano } from 'lucide-react'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent, type Locator } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Group } from './Group'
import { ShortcutsProvider } from './lib/shortcuts'
import { PanelMemoryContext } from './panel-memory'
import { Rail, RailPanel } from './Rail'
import type { PanelMode } from './rail-panel'

await allLocalesReady()

it('keeps the longest Russian name inside the rail, chosen too', async () => {
  const { container } = await render(
    <Rail
      id="test-rail"
      label="Панели"
      places={[{ value: 'players', label: 'Исполнители', icon: Piano }]}
      value="players"
      onValue={() => undefined}
    />,
  )
  await document.fonts.ready
  const rail = container.querySelector('nav')?.getBoundingClientRect()
  const name = [...container.querySelectorAll('[role=tab]')].find(
    (each) => each.textContent === 'Исполнители',
  )
  const text = document.createRange()
  if (name) text.selectNodeContents(name)
  const box = text.getBoundingClientRect()
  expect(box.width).toBeGreaterThan(0)
  expect(box.left).toBeGreaterThanOrEqual((rail?.left ?? 0) + 2)
  expect(box.right).toBeLessThanOrEqual((rail?.right ?? 0) - 2)
})

it('leaves a named strip when hidden, which brings it back', async () => {
  function Remembered() {
    const [hidden, setHidden] = useState<readonly string[]>([])
    return (
      <PanelMemoryContext
        value={{
          hidden,
          hide: (panels, next) => setHidden(next ? panels : []),
          sizeOf: () => undefined,
          remember: () => undefined,
          windowOf: () => undefined,
          place: () => undefined,
        }}
      >
        <Rail
          id="test-rail"
          label="Score settings"
          places={[{ value: 'view', label: 'View', icon: Eye }]}
          value={null}
          onValue={() => undefined}
        />
      </PanelMemoryContext>
    )
  }
  await render(<Remembered />)
  const view = page.getByRole('tab', { name: 'View' })
  await page.getByRole('button', { name: 'Hide' }).click()
  await expect.element(view).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Score settings' }).click()
  await expect.element(view).toBeVisible()
})

function Folding({ mode = 'left' }: { mode?: PanelMode }) {
  const [hidden, setHidden] = useState<readonly string[]>([])
  const [value, setValue] = useState<'view' | null>('view')
  return (
    <PanelMemoryContext
      value={{
        hidden,
        hide: (panels, next) => setHidden(next ? panels : []),
        sizeOf: () => undefined,
        remember: () => undefined,
        windowOf: () => undefined,
        place: () => undefined,
      }}
    >
      <Rail
        id="test-rail"
        label="Score settings"
        places={[
          { value: 'audio', label: 'Audio', icon: Piano },
          { value: 'view', label: 'View', icon: Eye },
        ]}
        value={value}
        onValue={(next) => setValue(next === null ? null : 'view')}
        win={{ mode, at: { right: 40, top: 40 }, onMode: () => {}, onMove: () => {} }}
        panel={value ? <RailPanel title="View">Notes</RailPanel> : null}
      />
    </PanelMemoryContext>
  )
}

const press = (on: Locator) => {
  const element = on.element()
  if (element instanceof HTMLElement) element.focus()
  return userEvent.keyboard('{Enter}')
}
const tab = page.getByRole('tab', { name: 'View' })
const edge = page.getByRole('separator', { name: 'Panel width' })

it('hands the focus to the place’s tab when the panel is closed', async () => {
  await render(<Folding />)
  await press(page.getByRole('tabpanel').getByRole('button', { name: 'Hide' }))
  await expect.element(tab).toHaveFocus()
})

it('keeps the focus on the panel’s edge while it folds and opens', async () => {
  await render(<Folding />)
  await press(edge)
  await expect.element(edge).toHaveAttribute('aria-valuenow', '0')
  await expect.element(edge).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(edge).toHaveAttribute('aria-valuenow', '352')
  await expect.element(edge).toHaveFocus()
})

it('hands the focus to the tab when no edge is left after a fold', async () => {
  await render(<Folding mode="right" />)
  await press(edge)
  await expect.element(tab).toHaveFocus()
})

it('hands the focus to the strip when hidden, and back to the button that hides', async () => {
  await render(<Folding />)
  const hide = page.getByRole('navigation').getByRole('button', { name: 'Hide' })
  await press(hide)
  await expect.element(page.getByRole('button', { name: 'Score settings' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(hide).toHaveFocus()
})

it.each(['bottom', 'max'] as const)(
  'brings all of a tall panel into view, with a card in one piece: %s',
  async (mode) => {
    await render(
      <div className="relative h-150 w-250">
        <Rail
          id="test-rail"
          label="Score settings"
          places={[{ value: 'view', label: 'View', icon: Eye }]}
          value="view"
          onValue={() => undefined}
          win={{ mode, at: { right: 24, top: 100 }, onMode: () => {}, onMove: () => {} }}
          panel={
            <RailPanel title="View">
              <div className="card">Card</div>
              <Group title="Tall">
                <div className="h-250">Tall one</div>
                <button type="button">Last</button>
              </Group>
            </RailPanel>
          }
        />
      </div>,
    )
    const last = page.getByRole('button', { name: 'Last' })
    last.element().scrollIntoView()
    await expect.element(last).toBeInViewport()
    expect(
      page.getByText('Card', { exact: true }).element().getBoundingClientRect().height,
    ).toBeGreaterThan(0)
  },
)

it('keeps a floating panel inside a window smaller than the one it was left in', async () => {
  const onMove = vi.fn<(at: { right: number; top: number }) => void>()
  await render(
    <Rail
      id="test-rail"
      label="Score settings"
      places={[{ value: 'view', label: 'View', icon: Eye }]}
      value="view"
      onValue={() => undefined}
      win={{ mode: 'float', at: { right: 5000, top: 5000 }, onMode: () => {}, onMove }}
      panel={<RailPanel title="View">Notes</RailPanel>}
    />,
  )
  const close = page.getByRole('tabpanel').getByRole('button', { name: 'Hide' })
  await expect.element(close).toBeInViewport({ ratio: 1 })
  const panel = page.getByRole('tabpanel').element().getBoundingClientRect()
  expect(panel.bottom).toBeGreaterThan(close.element().getBoundingClientRect().bottom)
  expect(onMove).not.toHaveBeenCalled()
})

it('finds its panels in its own search', async () => {
  const onValue = vi.fn()
  await render(
    <ShortcutsProvider>
      <Rail
        id="test-rail"
        label="Panels"
        places={[{ value: 'accompany', label: 'Accomp.', tip: 'Accompaniment', icon: Piano }]}
        value={null}
        onValue={onValue}
        search={{ actions: [], onShortcuts: () => undefined }}
      />
    </ShortcutsProvider>,
  )
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('combobox').fill('accompaniment')
  await page.getByRole('option', { name: 'Accompaniment' }).click()
  expect(onValue).toHaveBeenCalledWith('accompany')
})
