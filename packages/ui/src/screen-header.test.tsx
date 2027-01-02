import { Plus, Search } from 'lucide-react'
import { useEffect } from 'react'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ScreenHeader } from './ScreenHeader'
import { Button } from './Button'
import { SLOT_HOOK } from './lib/dom-hooks'
import { PageToolbarContext } from './page-toolbar-context'
import { ScreenBarContext } from './screen-bar'

await allLocalesReady()

const { innerWidth, innerHeight } = window

afterEach(async () => {
  scrollTo(0, 0)
  await page.viewport(innerWidth, innerHeight)
})

function Screen({ height }: { height: number }) {
  return (
    <main>
      <ScreenHeader title="Intervals" />
      <div style={{ height }} />
    </main>
  )
}

const bar = () => {
  const header = document.querySelector('header')
  if (!header) throw new Error('The page has no bar')
  return header
}
const lined = () => getComputedStyle(bar()).borderBottomColor !== 'rgba(0, 0, 0, 0)'

it('keeps the title in a bar over the page while it scrolls, and lines it off', async () => {
  await page.viewport(402, 700)
  const screen = await render(<Screen height={2000} />)
  expect(lined()).toBe(false)

  scrollTo(0, 300)
  await expect.poll(lined).toBe(true)
  await expect.element(page.getByRole('heading', { name: 'Intervals' })).toBeInViewport()
  expect(bar().getBoundingClientRect().width).toBeGreaterThanOrEqual(402)

  await screen.rerender(<Screen height={100} />)
  await expect.poll(lined).toBe(false)
})

it.each([375, 360, 320])(
  'never sets a page title larger on a phone %i wide than on a wider one',
  async (width) => {
    await page.viewport(402, 874)
    await render(<ScreenHeader titleStyle="large" title="Progressions" back />)
    const size = () => {
      const title = page.getByRole('heading', { name: 'Progressions' }).element()
      return parseFloat(getComputedStyle(title).fontSize)
    }
    const wide = size()
    await page.viewport(width, 780)
    expect(size()).toBeLessThanOrEqual(wide)
  },
)

it('takes over the title printed in the page once it has gone under the bar', async () => {
  await page.viewport(402, 700)
  await render(
    <main>
      <ScreenHeader titleStyle="on-page" title="Minuet in G" back />
      <h2 {...SLOT_HOOK.on('printed-title')}>Minuet in G</h2>
      <div style={{ height: 2000 }} />
    </main>,
  )
  const inBar = () => bar().querySelector('p')?.textContent ?? null
  expect(inBar()).toBeNull()

  scrollTo(0, 300)
  await expect.poll(inBar).toBe('Minuet in G')

  scrollTo(0, 0)
  await expect.poll(inBar).toBeNull()
})

it('gives the page its height before the first paint', async () => {
  const reports: number[] = []
  let painted = false
  function Page() {
    useEffect(() => {
      painted = true
    })
    return <ScreenHeader title="Scales and keys" />
  }
  await render(
    <ScreenBarContext
      value={{
        report: (height) => {
          if (!painted) reports.push(height)
        },
      }}
    >
      <Page />
    </ScreenBarContext>,
  )
  expect(reports[0]).toBeGreaterThan(40)
})

it.each([
  { buttons: 200, shown: true },
  { buttons: 400, shown: false },
])(
  'shows the title beside a side panel only while it has room, with $buttons px of buttons',
  async ({ buttons, shown }) => {
    await page.viewport(1280, 800)
    const toolbar = {
      foot: null,
      header: null,
      measureFoot: () => undefined,
      placeHeader: (header: HTMLElement | null) => {
        const button = document.createElement('div')
        button.style.width = `${String(buttons)}px`
        header?.append(button)
        return undefined
      },
    }
    await render(
      <PageToolbarContext value={toolbar}>
        <div style={{ width: 560 }}>
          <ScreenHeader title="Jam in C major" back />
        </div>
      </PageToolbarContext>,
    )
    const title = page.getByRole('heading', { name: 'Jam in C major' }).element()
    expect(title.getBoundingClientRect().width > 1).toBe(shown)
  },
)

async function besideButtons(title: string, header: number, room: number) {
  await page.viewport(1280, 800)
  const buttons = document.createElement('div')
  buttons.style.width = `${String(room)}px`
  const toolbar = {
    foot: null,
    header: null,
    measureFoot: () => undefined,
    placeHeader: (place: HTMLElement | null) => {
      place?.append(buttons)
      return undefined
    },
  }
  await render(
    <PageToolbarContext value={toolbar}>
      <div style={{ width: header }}>
        <ScreenHeader title={title} back />
      </div>
    </PageToolbarContext>,
  )
  await document.fonts.ready
  return { buttons, heading: page.getByRole('heading').element() }
}

it.each([
  { title: 'Гаммы и тональности', header: 912, room: 548 },
  { title: 'Five-finger position in C major', header: 860, room: 400 },
])('keeps "$title" whole and apart from many buttons', async ({ title, header, room }) => {
  const { buttons, heading } = await besideButtons(title, header, room)
  expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth)
  const gap = buttons.getBoundingClientRect().left - heading.getBoundingClientRect().right
  expect(gap).toBeGreaterThanOrEqual(12)
})

it.each([
  { title: 'Metronome', header: 860, room: 150 },
  { title: 'Интервалы', header: 912, room: 520 },
])('keeps "$title" at its full size while it has room', async ({ title, header, room }) => {
  const { heading } = await besideButtons(title, header, room)
  expect(getComputedStyle(heading).fontSize).toBe('30px')
  expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth)
})

it.each([
  ['a filled button on the edge of the page', 'primary', 0],
  ['a bare one a little past it, so its sign looks level', 'ghost', 4],
] as const)('sets %s', async (_name, tone, past) => {
  await page.viewport(402, 700)
  await render(
    <ScreenHeader
      title="Songs"
      tools={
        <>
          <Button label="Search" icon={Search} tone="ghost" onClick={() => {}} />
          <Button label="New" icon={Plus} tone={tone} onClick={() => {}} />
        </>
      }
    />,
  )
  const right = (element: Element | null | undefined) => element?.getBoundingClientRect().right ?? 0
  const last = page.getByRole('button', { name: 'New' }).element()
  expect(right(last) - right(bar().firstElementChild)).toBe(past)
})
