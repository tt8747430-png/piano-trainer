import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SongPrint } from './SongPrint'

const engraver = vi.hoisted(() => ({ lines: 0 }))

vi.mock(
  '../../../../packages/ui/src/music/score/verovio/draw.ts',
  async (original: () => Promise<Record<'drawScore', (...given: unknown[]) => unknown>>) => {
    const real = await original()
    return {
      ...real,
      drawScore: async (...given: unknown[]) => {
        engraver.lines += 1
        if (engraver.lines === 2) throw new Error('This line cannot be engraved')
        return real.drawScore(...given)
      },
    }
  },
)

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C G F C G C G F C G F C G'],
}

it('prints a score with a line that could not be engraved, and says so in its place', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <SongPrint
        view="sheet"
        title="Song"
        performance={arrangePiece(SONG, ownChoice(SONG), catalogPatterns)}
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
  const printed = document.querySelector('[data-slot=song-print]')
  expect(printed?.querySelectorAll('g.system').length).toBe(engraver.lines - 1)
  expect(printed?.textContent).toContain('The score can\u2019t be shown.')
  print.mockRestore()
})
