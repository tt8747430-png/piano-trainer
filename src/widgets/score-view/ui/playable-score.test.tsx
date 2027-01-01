import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { elementIn, elementsIn } from '@piano/ui/lib'
import type { BarRange } from '@/features/playback'
import type { ScoreAnnotation, StaffId } from '@piano/music/notation'
import '@/styles/index.css'
import { PlayableScore, type SheetViewChoice } from './PlayableScore'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C G F C G F C G F C G F C'],
}
const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)
const LONG: ChartPiece = { ...SONG, lines: [...SONG.lines, ...SONG.lines] }
const long = arrangePiece(LONG, ownChoice(LONG), catalogPatterns)

const Panorama = ({
  current,
  annotations,
  onStaff,
  onJump = () => {},
  loop = null,
  onLoopChange,
  view,
  music = performance,
  coveredFrom,
}: {
  current: number
  annotations?: readonly ScoreAnnotation[]
  onStaff?: (staff: StaffId) => void
  onJump?: (beatGroup: number) => void
  loop?: BarRange | null
  onLoopChange?: (loop: BarRange | null) => void
  view?: SheetViewChoice
  music?: typeof performance
  coveredFrom?: number
}) => (
  <SettingsStoreProvider store={createSettingsStore()}>
    <div style={{ position: 'fixed', inset: '0 0 auto', height: 200 }}>
      <PlayableScore
        sheet={{ title: 'Song', performance: music }}
        at={{ current, playing: true }}
        onJump={onJump}
        loop={loop}
        {...(onLoopChange ? { onLoopChange } : {})}
        annotations={annotations}
        onStaff={onStaff}
        view={view}
        coveredFrom={coveredFrom}
      />
    </div>
  </SettingsStoreProvider>
)

const staves = () =>
  [...document.querySelectorAll('svg g.staff')].map((staff) => staff.getBoundingClientRect())

const settled = () => new Promise((done) => setTimeout(done, 300))

const played = () => {
  const line = document
    .querySelector('[data-slot="playhead"]')
    ?.closest('[data-slot="sheet-system"]')
  const drawn = [...(line?.querySelectorAll('g.staff') ?? [])].map((staff) =>
    staff.getBoundingClientRect(),
  )
  return line?.previousElementSibling?.matches('[data-slot="sheet-system"]') && drawn.length > 0
    ? {
        top: Math.min(...drawn.map((box) => box.top)),
        bottom: Math.max(...drawn.map((box) => box.bottom)),
      }
    : { top: Number.NaN, bottom: Number.NaN }
}

it('fits every staff of the panorama into a low screen', async () => {
  await page.viewport(844, 390)
  await render(<Panorama current={0} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await expect.poll(() => Math.max(...staves().map((box) => box.bottom))).toBeLessThanOrEqual(200)
})

it('follows the playhead along the panorama', async () => {
  await page.viewport(844, 390)
  const screen = await render(<Panorama current={0} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await screen.rerender(<Panorama current={performance.beatGroups.length - 1} />)
  const last = () => staves().at(-1)?.left ?? Number.NaN
  await expect.poll(last).toBeLessThan(844)
})

it('prints a fingering the player marked, also with the score’s own fingering hidden', async () => {
  await render(
    <Panorama
      current={0}
      annotations={[{ at: 0, staff: 'treble', kind: 'fingering', value: 3 }]}
    />,
  )
  await expect
    .poll(() => document.querySelectorAll('[data-slot="score"] g.fing').length, { timeout: 10_000 })
    .toBe(1)
})

it('draws a circle around every note of a circled chord', async () => {
  await render(<Panorama current={0} annotations={[{ at: 0, staff: 'treble', kind: 'circle' }]} />)
  const circles = () => [...document.querySelectorAll('[data-slot="circled-notes"] > *')]
  await expect.poll(() => circles().length, { timeout: 10_000 }).toBe(1)
  const ring = circles()[0]?.getBoundingClientRect()
  const heads = [...document.querySelectorAll('[id^="n-treble-0-"] .notehead')].map((head) =>
    head.getBoundingClientRect(),
  )
  expect(heads.length).toBeGreaterThan(0)
  expect(ring?.top).toBeLessThan(Math.min(...heads.map((head) => head.top)))
  expect(ring?.bottom).toBeGreaterThan(Math.max(...heads.map((head) => head.bottom)))
  expect(ring?.left).toBeLessThan(Math.min(...heads.map((head) => head.left)))
  expect(ring?.right).toBeGreaterThan(Math.max(...heads.map((head) => head.right)))
})

it('says which staff the chosen note is on', async () => {
  await page.viewport(844, 390)
  const onStaff = vi.fn<(staff: StaffId) => void>()
  await render(<Panorama current={0} onStaff={onStaff} />)
  const head = () => document.querySelector('[id^="n-bass-0-"] .notehead')
  await expect.poll(head, { timeout: 10_000 }).not.toBeNull()
  await expect.poll(() => head()?.getBoundingClientRect().bottom).toBeLessThan(200)
  const box = head()?.getBoundingClientRect()
  if (!box) throw new Error('No bass note is drawn')
  const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }
  const target = document.elementFromPoint(at.clientX, at.clientY)
  for (const type of ['pointerdown', 'pointerup'])
    target?.dispatchEvent(new PointerEvent(type, { ...at, bubbles: true, isPrimary: true }))
  target?.dispatchEvent(new MouseEvent('click', { ...at, bubbles: true, detail: 1 }))
  await expect.poll(() => onStaff.mock.lastCall).toEqual(['bass'])
})

it('names the page after the song in the panorama', async () => {
  document.title = ''
  await render(<Panorama current={0} />)
  await expect.element(page.getByRole('heading', { level: 1, name: 'Song' })).toBeInTheDocument()
  expect(document.title).toContain('Song')
})

it('moves the playhead to the bar pressed, though no note is under the finger', async () => {
  await page.viewport(844, 390)
  const onJump = vi.fn()
  await render(<Panorama current={0} onJump={onJump} />)
  const bar = page.getByRole('button', { name: /^Bar 2/ })
  await expect.element(bar, { timeout: 10_000 }).toBeInTheDocument()
  const { width, height } = bar.element().getBoundingClientRect()
  await bar.click({ position: { x: width * 0.85, y: height * 0.5 } })
  const last = performance.beatGroups.findLastIndex((group) => group.bar === 1)
  expect(onJump).toHaveBeenCalledExactlyOnceWith(last)
})

it('loops a bar pressed twice, and frees it when it is pressed twice again', async () => {
  const onLoopChange = vi.fn()
  const { rerender } = await render(<Panorama current={0} onLoopChange={onLoopChange} />)
  const second = page.getByRole('button', { name: /^Bar 2/ }).first()
  await second.dblClick()
  expect(onLoopChange).toHaveBeenLastCalledWith({ first: 1, last: 1 })
  await rerender(<Panorama current={0} loop={{ first: 1, last: 1 }} onLoopChange={onLoopChange} />)
  await second.dblClick()
  expect(onLoopChange).toHaveBeenLastCalledWith(null)
})

it('keeps its lines still from side to side as it follows the music', async () => {
  await page.viewport(402, 874)
  await render(
    <Panorama
      current={0}
      view={{ layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] }}
    />,
  )
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  const lines = document.querySelector('[data-slot="score-scroller"]')
  expect(lines?.scrollWidth).toBe(lines?.clientWidth)
})

it('has nothing of its own to scroll where the page gives it all the room it needs', async () => {
  await page.viewport(402, 874)
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PlayableScore
        sheet={{ title: 'Song', performance }}
        view={{ layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] }}
      />
    </SettingsStoreProvider>,
  )
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await settled()
  const lines = document.querySelector('[data-slot="score-scroller"]')
  expect(lines?.scrollHeight).toBe(lines?.clientHeight)
})

it('shows the whole of the line being played on a phone held sideways', async () => {
  await page.viewport(874, 402)
  const lines = { layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] } as const
  const screen = await render(<Panorama current={0} view={lines} music={long} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  const middle = Math.floor(long.beatGroups.length / 2)
  await screen.rerender(<Panorama current={middle} view={lines} music={long} />)
  await expect.poll(() => played().bottom, { timeout: 5_000 }).toBeLessThanOrEqual(200)
  await expect.poll(() => played().top, { timeout: 5_000 }).toBeGreaterThanOrEqual(0)
})

it('keeps the line being played in sight when the phone is turned', async () => {
  const lines = { layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] } as const
  const middle = Math.floor(long.beatGroups.length / 2)
  await page.viewport(402, 874)
  await render(<Panorama current={middle} view={lines} music={long} />)
  await expect.poll(() => played().top, { timeout: 10_000 }).toBeLessThan(200)
  await page.viewport(874, 402)
  await expect.poll(() => played().bottom, { timeout: 5_000 }).toBeLessThanOrEqual(200)
  await expect.poll(() => played().top, { timeout: 5_000 }).toBeGreaterThanOrEqual(0)
})

it('leaves the page where the reader scrolled it when the window gets lower', async () => {
  const lines = { layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] } as const
  await page.viewport(402, 874)
  await render(<Panorama current={long.beatGroups.length - 1} view={lines} music={long} />)
  await expect.poll(() => played().top, { timeout: 10_000 }).toBeLessThan(200)
  const sheet = elementIn(document, '[data-slot="score-scroller"]', HTMLElement)
  await settled()
  sheet?.scrollTo({ top: 0, behavior: 'instant' })
  await expect.poll(() => played().top).toBeGreaterThan(200)
  await settled()
  const frame = sheet?.parentElement
  if (frame) frame.style.height = '150px'
  await expect.poll(() => sheet?.clientHeight).toBe(150)
  await settled()
  expect(sheet?.scrollTop).toBe(0)
})

it('keeps room for the lines it has not drawn yet', async () => {
  const lines = { layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] } as const
  const piece: ChartPiece = {
    ...SONG,
    lines: Array.from({ length: 12 }, () => SONG.lines[0] ?? ''),
  }
  const music = arrangePiece(piece, ownChoice(piece), catalogPatterns)
  await render(<Panorama current={0} view={lines} music={music} />)
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  const heights = () =>
    elementsIn(document, '[data-slot="sheet-system"]', HTMLElement).map((line) => line.offsetHeight)
  await expect.poll(() => heights().length).toBeGreaterThan(3)
  await expect.poll(() => Math.min(...heights()) / Math.max(...heights())).toBeGreaterThan(0.8)
})

const bottomOf = (selector: string, said: string) => {
  for (const mark of document.querySelectorAll(selector)) {
    const texts = document.createTreeWalker(mark, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      if (!texts.currentNode.textContent?.includes(said)) continue
      const letters = document.createRange()
      letters.selectNodeContents(texts.currentNode)
      return letters.getBoundingClientRect().bottom
    }
  }
  return Number.NaN
}

it('prints the opening tempo whole, and each tempo mark after it clear of the one before', async () => {
  await page.viewport(1300, 800)
  const marked: ChartPiece = {
    ...SONG,
    lines: ['{verse} {tempo=60 at=1 word=adagio} C G F C'],
    hands: { rh: 'C5/1[te:4=4.] D5/1 E5/2 | D5/4 | F5/4 | E5/4', lh: 'C3/4 | G3/4 | F3/4 | C3/4' },
  }
  const music = arrangePiece(marked, ownChoice(marked), catalogPatterns)
  await render(<Panorama current={0} music={music} />)
  const drawn = () => {
    const label = document.querySelector('[data-slot="bar-label"]')
    const words = document.createRange()
    if (label) words.selectNodeContents(label)
    const tempos = [...document.querySelectorAll('[data-slot="score"] g.tempo[id]')].map((mark) =>
      mark.getBoundingClientRect(),
    )
    const [first, ...rest] = [
      words.getBoundingClientRect(),
      ...tempos.sort((one, other) => one.left - other.left),
    ]
    const cut = (first?.right ?? 0) - (label?.getBoundingClientRect().right ?? 0)
    return {
      marks: rest.length,
      cut: cut > 1,
      level:
        Math.abs(
          bottomOf('[data-slot="bar-label"]', '80') -
            bottomOf('[data-slot="score"] g.tempo', 'Adagio'),
        ) < 0.75,
      clear: rest.every((box, at) => box.left > ((at === 0 ? first : rest[at - 1])?.right ?? 0)),
    }
  }
  await expect.poll(drawn, { timeout: 10_000 }).toEqual({
    marks: 2,
    cut: false,
    level: true,
    clear: true,
  })
})

it('leaves the page alone while it only shows the music', async () => {
  const lines = { layout: 'lines', chordSymbols: true, lyrics: true, hidden: [] } as const
  await page.viewport(874, 402)
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <div style={{ paddingTop: 300, paddingBottom: 900 }}>
        <PlayableScore sheet={{ title: 'Song', performance }} view={lines} systems={1} />
      </div>
    </SettingsStoreProvider>,
  )
  await expect.poll(() => staves().length, { timeout: 10_000 }).toBeGreaterThan(1)
  await settled()
  await settled()
  expect(window.scrollY).toBe(0)
})

it('keeps the staff unbroken where its notes are still to be found', async () => {
  await page.viewport(1280, 800)
  await render(
    <Panorama
      current={0}
      view={{ layout: 'lines', chordSymbols: false, lyrics: false, hidden: ['bass'] }}
      coveredFrom={performance.beatGroups[1]?.tick ?? 0}
    />,
  )
  const middles = (selector: string) =>
    [...document.querySelectorAll(selector)]
      .map((line) => line.getBoundingClientRect())
      .map((box) => (box.top + box.bottom) / 2)
      .slice(0, 5)
  const printed = () => middles('[data-slot="sheet-system"] svg g.staff > path')
  await expect.poll(() => printed().length, { timeout: 10_000 }).toBe(5)
  await expect.poll(() => middles('[data-slot="empty-staff"] > *').length).toBe(5)
  const drawn = middles('[data-slot="empty-staff"] > *')
  printed().forEach((at, line) => {
    expect(Math.abs(at - (drawn[line] ?? Number.NaN)), `line ${line + 1}`).toBeLessThan(1)
  })
})
