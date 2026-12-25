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

it.each(['grid', 'lyrics', 'diagrams'] as const)(
  'keeps the %s off the edges of a full-width player',
  async (view) => {
    await render(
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
    const title = page.getByRole('heading', { name: 'Song' })
    await expect.element(title).toBeVisible()
    expect(title.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(LEAST_MARGIN)
    const lefts = [...page.getByTestId('player').element().querySelectorAll('button')].map(
      (button) => button.getBoundingClientRect().left,
    )
    expect(Math.min(...lefts)).toBeGreaterThanOrEqual(LEAST_MARGIN)
  },
)
