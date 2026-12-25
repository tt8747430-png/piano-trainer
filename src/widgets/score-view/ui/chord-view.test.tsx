import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ChordView } from './ChordView'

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

const show = (view: 'grid' | 'lyrics' | 'diagrams') =>
  render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <div data-testid="player" className="fixed inset-0 [--gutter:0px]">
        <ChordView
          view={view}
          title="Song"
          performance={arrangePiece(SONG, ownChoice(SONG), catalogPatterns)}
          headings={[]}
          beatGroup={0}
          clock={null}
          playing={false}
          onJump={() => {}}
          loop={null}
          onLoopChange={() => {}}
          words
          diagramsStrip
          lyricsStrip
          pinned
          textSize="medium"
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

const names = () => [...document.querySelectorAll('[data-slot=chord-slot] > span:last-child')]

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
