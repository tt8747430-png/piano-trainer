import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SongPrint } from './SongPrint'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
}
const performance = arrangePiece(SONG, ownChoice(SONG), catalogPatterns)

it.each(['sheet', 'grid', 'lyrics'] as const)(
  'prints who wrote the song on its %s',
  async (view) => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await render(
      <SettingsStoreProvider store={createSettingsStore()}>
        <SongPrint
          view={view}
          title="Song"
          credits={{ composer: 'Clara Schumann' }}
          performance={performance}
          headings={[]}
          tempo={80}
          sheet={{
            view: { chordSymbols: true, lyrics: true, hidden: [] },
            piano: true,
            staffNames: [],
            layout: undefined,
            laidOut: undefined,
          }}
          onDone={() => {}}
        />
      </SettingsStoreProvider>,
    )
    await expect.poll(() => print.mock.calls.length, { timeout: 10_000 }).toBe(1)
    expect(document.querySelector('[data-slot=song-print]')?.textContent).toContain(
      'Clara Schumann',
    )
    expect(document.querySelectorAll('[data-row-end=final]')).toHaveLength(view === 'grid' ? 1 : 0)
    print.mockRestore()
  },
)
