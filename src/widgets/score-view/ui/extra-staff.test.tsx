import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { catalogPatterns } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PrintedScore } from './PrintedScore'

await allLocalesReady()

const PRELUDE: ChartPiece = {
  id: 'prelude',
  kind: 'song',
  title: 'Prelude',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C'],
  hands: { rh: 'C5/4 | D5/4 | E5/4 | F5/4', lh: 'C3/4 | D3/4 | E3/4 | F3/4' },
  staves: [
    {
      clef: 'treble',
      notes: 'r/4 | r/4 | r/4 | C6/4',
      extra: { hand: 'rh', side: 'above', bars: [{ first: 3, last: 3 }] },
    },
  ],
}

it('draws three braced staves in the system with the extra staff, two in the other', async () => {
  let ready = false
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PrintedScore
        performance={arrangePiece(PRELUDE, ownChoice(PRELUDE), catalogPatterns)}
        view={{ chordSymbols: true, lyrics: true, hidden: [] }}
        piano
        staffNames={[]}
        layout={{ barsPerSystem: 2 }}
        laidOut={undefined}
        title="Prelude"
        credits={undefined}
        headings={[]}
        onReady={() => {
          ready = true
        }}
      />
    </SettingsStoreProvider>,
  )
  await expect.poll(() => ready, { timeout: 10_000 }).toBe(true)
  const systems = [...document.querySelectorAll('g.system')]
  expect(
    systems.map(
      (system) => system.querySelector('g.measure')?.querySelectorAll(':scope > g.staff').length,
    ),
  ).toEqual([2, 3])
  expect(systems.map((system) => system.querySelectorAll('g.grpSym').length)).toEqual([1, 1])
})
