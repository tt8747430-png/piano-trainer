import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { textToSheet } from '@piano/music/arrangement'
import { ChordSheetPrint, type ChordSheetToPrint } from './ChordSheetPrint'

it.each(['sheet', 'chords'] as const)('prints the chord sheet as it is shown: %s', async (show) => {
  const sheet = textToSheet('C 4/4; verse: C | Am | F | G')
  const style = styleBook(catalogPatterns.items()).styles[0]
  if (!sheet || !style) throw new Error('nothing to print')
  const songPrint = vi.fn((_printed: ChordSheetToPrint) => null)
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ChordSheetPrint
        sheet={sheet}
        show={show}
        style={style}
        block={false}
        title="Checked"
        tempo={100}
        headings={['Verse']}
        songPrint={songPrint}
        onDone={() => undefined}
      />
    </SettingsStoreProvider>,
  )
  expect(songPrint.mock.lastCall?.[0].view).toBe(show === 'sheet' ? 'sheet' : 'grid')
})
