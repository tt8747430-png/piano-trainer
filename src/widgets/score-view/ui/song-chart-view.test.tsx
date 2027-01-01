import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider, type SettingsStore } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { allLocalesReady } from '@/shared/i18n'
import type { BarRange } from '@/features/playback'
import '@/styles/index.css'
import { BAR_HOOK, elementIn } from '@piano/ui/lib'
import { SongChartView } from './SongChartView'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C G F C G'],
}

const LEAST_MARGIN = 8

const LONG: ChartPiece = {
  ...SONG,
  lines: ['C', 'D', 'E', 'F', 'G', 'A', 'B'].flatMap((root) =>
    ['', 'm', '7'].map((kind) => `{verse} ${root}${kind} G F C G F C ${root}`),
  ),
}

const show = (
  view: 'grid' | 'lyrics' | 'diagrams',
  {
    song = SONG,
    beatGroup = 0,
    headings = [],
    onSectionLoop = () => {},
    loop = null,
    settings = createSettingsStore(),
  }: {
    song?: ChartPiece
    beatGroup?: number
    headings?: readonly string[]
    onSectionLoop?: (loop: BarRange | null) => void
    loop?: BarRange | null
    settings?: SettingsStore
  } = {},
) =>
  render(
    <SettingsStoreProvider store={settings}>
      <div data-testid="player" className="fixed inset-0 [--gutter:0px]">
        <SongChartView
          view={view}
          title="Song"
          performance={arrangePiece(song, ownChoice(song), catalogPatterns)}
          headings={headings}
          beatGroup={beatGroup}
          clock={null}
          playing={false}
          onJump={() => {}}
          loop={loop}
          onLoopChange={() => {}}
          onSectionLoop={onSectionLoop}
          look={{
            lyrics: true,
            diagramsStrip: true,
            lyricsStrip: true,
            pinned: true,
            textSize: 'medium',
          }}
        />
      </div>
    </SettingsStoreProvider>,
  )

it.each(['grid', 'lyrics', 'diagrams'] as const)(
  'keeps the %s off the edges of a full-width player',
  async (view) => {
    await show(view)
    const title = page.getByRole('heading', { name: 'Song' })
    await expect.element(title).toBeVisible()
    expect(title.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(LEAST_MARGIN)
    const lefts = [...page.getByTestId('player').element().querySelectorAll('button')].map(
      (button) => button.getBoundingClientRect().left,
    )
    expect(Math.min(...lefts)).toBeGreaterThanOrEqual(LEAST_MARGIN)
  },
)

it.each(['grid', 'lyrics'] as const)('loops a section by its name in the %s', async (view) => {
  const onSectionLoop = vi.fn()
  await show(view, {
    song: { ...SONG, lines: ['{verse} C G F C', '{chorus} F G C C'] },
    headings: ['Verse', 'Chorus'],
    onSectionLoop,
  })
  await page.getByRole('button', { name: 'Loop Chorus' }).click()
  expect(onSectionLoop).toHaveBeenLastCalledWith({ first: 4, last: 7 })
})

it('keeps the loop’s grips on their bars when the grid’s rows get longer', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(1300, 800)
  try {
    const settings = createSettingsStore()
    setScoreView(settings, { gridBars: 4 })
    await show('grid', { settings, loop: { first: 5, last: 6 } })
    const barBox = () =>
      elementIn(document, BAR_HOOK.is(5), HTMLElement)?.getBoundingClientRect() ?? new DOMRect()
    const grip = page.getByRole('slider', { name: 'Loop start' })
    const off = () => {
      const { left, top } = grip.element().getBoundingClientRect()
      return [Math.round(left - barBox().left), Math.round(top - barBox().top)]
    }
    await expect.element(grip).toBeVisible()
    const before = off()
    const row = barBox().top
    setScoreView(settings, { gridBars: 8 })
    await expect.poll(() => barBox().top).toBeLessThan(row)
    await expect.poll(off).toEqual(before)
  } finally {
    await page.viewport(innerWidth, innerHeight)
  }
})

const names = () => [...document.querySelectorAll('[data-slot=chord-slot] > span:last-child')]

const CROWDED: ChartPiece = {
  ...SONG,
  lines: [
    '{verse} F(add9) Bbmaj7/D C/Bb:1 Bbmaj7:1 C7sus4:2 F Dm7:2 Dm7/C:2 Bbmaj9 Gm7:2 C13:1 C7sus4:1 F',
  ],
}

it.each([1300, 700, 375])(
  'keeps every chord of the grid in its tile and bar at %i',
  async (width) => {
    const { innerWidth, innerHeight } = window
    await page.viewport(width, 800)
    try {
      await show('grid', { song: CROWDED })
      await document.fonts.ready
      await expect.poll(() => document.querySelectorAll('[data-chords]').length).toBeGreaterThan(8)
      const outside = [...document.querySelectorAll('[data-slot=chord-symbol]')].flatMap((name) => {
        const inner = name.getBoundingClientRect()
        const tile = name.closest('button > span')?.getBoundingClientRect()
        const bar = name.closest('button')?.getBoundingClientRect()
        const holds = (box?: DOMRect) =>
          box !== undefined && inner.right <= box.right + 0.5 && inner.bottom <= box.bottom + 0.5
        const tileIn = tile !== undefined && bar !== undefined && tile.right <= bar.right + 0.5
        return holds(tile) && tileIn ? [] : [name.textContent]
      })
      expect(outside).toEqual([])
    } finally {
      await page.viewport(innerWidth, innerHeight)
    }
  },
)

it('dims the next diagram but not its name', async () => {
  await show('diagrams')
  await expect.poll(() => names().length).toBeGreaterThan(1)
  const next = names()[1]?.closest('button')
  expect(next && getComputedStyle(next).opacity).toBe('1')
})

it('keeps the names under the diagrams when the room runs short', async () => {
  const { innerWidth, innerHeight } = window
  await page.viewport(201, 260)
  document.documentElement.style.setProperty('--spacing', '2.5px')
  document.documentElement.style.setProperty('--float-room', '160px')
  try {
    await show('diagrams')
    await expect.poll(() => names().length).toBeGreaterThan(1)
    const name = names()[0]?.getBoundingClientRect()
    const row = names()[0]?.closest('button')?.parentElement?.getBoundingClientRect()
    expect(name?.bottom).toBeLessThanOrEqual((row?.bottom ?? 0) + 1)
  } finally {
    document.documentElement.style.removeProperty('--spacing')
    document.documentElement.style.removeProperty('--float-room')
    await page.viewport(innerWidth, innerHeight)
  }
})

const playedPlace = () => {
  const place = document
    .querySelector('[aria-current="step"]:not([data-slot="beat-strip"] *)')
    ?.getBoundingClientRect()
  return { top: place?.top ?? Number.NaN, below: (place?.bottom ?? Number.NaN) - innerHeight }
}

it.each([
  ['grid', 0.3],
  ['lyrics', 0.7],
] as const)('keeps its place in the %s when the phone is turned', async (view, part) => {
  const { innerWidth: width, innerHeight: height } = window
  const music = arrangePiece(LONG, ownChoice(LONG), catalogPatterns)
  await page.viewport(402, 874)
  try {
    await show(view, { song: LONG, beatGroup: Math.floor(music.beatGroups.length * part) })
    await expect.poll(() => playedPlace().below).toBeLessThanOrEqual(LEAST_MARGIN)
    await page.viewport(874, 402)
    await new Promise((done) => setTimeout(done, 300))
    await expect.poll(() => playedPlace().below).toBeLessThanOrEqual(LEAST_MARGIN)
    await expect.poll(() => playedPlace().top).toBeGreaterThanOrEqual(0)
  } finally {
    await page.viewport(width, height)
  }
})

it('marks beats before the first chord with one rest in the grid, as in the strip', async () => {
  const song = { ...SONG, lines: ['{verse} _@1 C G F C'] }
  const grid = await show('grid', { song })
  expect(grid.container.querySelectorAll('button svg')).toHaveLength(1)
  await grid.unmount()
  const lyrics = await show('lyrics', { song })
  expect(lyrics.container.querySelectorAll('[data-slot=beat-strip] button svg')).toHaveLength(1)
})
