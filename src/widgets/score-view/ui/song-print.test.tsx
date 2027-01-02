import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  addFlow,
  flowOf,
  arrangePiece,
  FIRST_FLOW,
  focusPiece,
  ownChoice,
  renameFlow,
  type LayoutFormat,
  type ChartPiece,
} from '@/entities/piece'
import { catalogPatterns, PatternsProvider } from '@/entities/pattern'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { elementIn, elementsIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { SongPrint } from './SongPrint'
import { usePlayedMovements } from './use-played-movements'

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

it('prints no chord diagrams where none are asked for', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <SongPrint
        view="sheet"
        title="Song"
        performance={performance}
        headings={[]}
        tempo={80}
        sheet={{
          view: { chordSymbols: false, lyrics: true, hidden: [] },
          piano: true,
          staffNames: [],
          layout: undefined,
          laidOut: undefined,
        }}
        diagrams={false}
        onDone={() => {}}
      />
    </SettingsStoreProvider>,
  )
  await expect.poll(() => print.mock.calls.length, { timeout: 10_000 }).toBe(1)
  expect(document.querySelector('[data-slot=printed-diagrams]')).toBeNull()
  print.mockRestore()
})

it('prints the chord grid of a song in 3/4 four bars to a line', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  const waltz: ChartPiece = { ...SONG, meter: '3/4', lines: ['{verse} C G F C G'] }
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <SongPrint
        view="grid"
        title="Waltz"
        performance={arrangePiece(waltz, ownChoice(waltz), catalogPatterns)}
        headings={[]}
        tempo={80}
        onDone={() => {}}
      />
    </SettingsStoreProvider>,
  )
  await expect.poll(() => print.mock.calls.length).toBe(1)
  expect(document.querySelectorAll('[data-row-end]')).toHaveLength(2)
  print.mockRestore()
})

it.each([
  ['none', 0, 0, 3],
  ['above', 4, 0, 0],
  ['list', 0, 3, 0],
  ['both', 4, 3, 0],
] as const)(
  'prints chord diagrams as the layout asks: %s',
  async (chordDiagrams, above, listed, atEnd) => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await render(
      <SettingsStoreProvider store={createSettingsStore()}>
        <SongPrint
          view="sheet"
          title="Song"
          performance={performance}
          headings={[]}
          tempo={80}
          sheet={{
            view: { chordSymbols: true, lyrics: true, hidden: [] },
            piano: true,
            staffNames: [],
            layout: { chordDiagrams },
            laidOut: undefined,
          }}
          onDone={() => {}}
        />
      </SettingsStoreProvider>,
    )
    await expect.poll(() => print.mock.calls.length, { timeout: 10_000 }).toBe(1)
    const diagrams = document.querySelectorAll('[data-slot=song-print] [data-slot=key-diagram]')
    const inList = document.querySelectorAll('[data-slot=chord-list] [data-slot=key-diagram]')
    expect(inList).toHaveLength(listed)
    expect(diagrams).toHaveLength(above + listed + atEnd)
    print.mockRestore()
  },
)

it('prints every page within its paper when the drawn lines are taller than planned', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  const low: ChartPiece = {
    ...SONG,
    lines: [`{verse} ${Array.from({ length: 48 }, () => 'C').join(' ')}`],
    staves: [
      { notes: Array.from({ length: 48 }, () => 'E3/2 E6/2').join(' | ') },
      { notes: Array.from({ length: 48 }, () => 'E1/2 E4/2').join(' | ') },
    ],
  }
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <SongPrint
        view="sheet"
        title="Song"
        performance={arrangePiece(low, { ...ownChoice(low), tune: true }, catalogPatterns)}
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
  const printed = elementIn(document, '[data-slot=song-print]', HTMLElement)
  printed?.style.setProperty('display', 'block')
  const pages = elementsIn(document, '[data-slot=sheet-page]', HTMLElement)
  expect(pages.length).toBeGreaterThan(1)
  expect(pages.map((page) => page.offsetHeight - parseFloat(page.style.minHeight))).toEqual(
    pages.map(() => expect.closeTo(0, 0)),
  )
  expect(printed?.querySelectorAll('g.system').length).toBeGreaterThan(pages.length)
  print.mockRestore()
})

const TWO_MOVEMENTS = addFlow(SONG)
const ADAGIO = flowOf(TWO_MOVEMENTS).id
const SONATA: ChartPiece = { ...SONG, ...renameFlow(TWO_MOVEMENTS, ADAGIO, 'Adagio') }

function PrintedSonata({ from, layout }: { from: string; layout?: LayoutFormat }) {
  const piece = focusPiece(SONATA, from)
  const list = usePlayedMovements(piece, performance, 'score', ownChoice)
  return (
    <SongPrint
      view="sheet"
      title="Sonata"
      performance={performance}
      headings={[]}
      tempo={80}
      sheet={{
        view: { chordSymbols: true, lyrics: true, hidden: [] },
        piano: true,
        staffNames: [],
        layout,
        laidOut: undefined,
        movements: { layout: 'score', list },
      }}
      onDone={() => {}}
    />
  )
}

it.each([FIRST_FLOW, ADAGIO])(
  'prints every movement in order, whichever is open: %s',
  async (from) => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    await render(
      <SettingsStoreProvider store={createSettingsStore()}>
        <PatternsProvider repository={catalogPatterns}>
          <PrintedSonata from={from} />
        </PatternsProvider>
      </SettingsStoreProvider>,
    )
    await expect.poll(() => print.mock.calls.length, { timeout: 10_000 }).toBe(1)
    const pages = elementsIn(document, '[data-slot=song-print] [data-slot=sheet-page]', HTMLElement)
    expect(pages.map((page) => /Sonata|Adagio/.exec(page.textContent)?.[0])).toEqual([
      'Sonata',
      'Adagio',
    ])
    expect(pages.map((page) => page.querySelectorAll('g.system').length > 0)).toEqual([true, true])
    print.mockRestore()
  },
)

it('starts a movement under the last one when the layout gives it no page of its own', async () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PatternsProvider repository={catalogPatterns}>
        <PrintedSonata from="f1" layout={{ flowBreak: 'none' }} />
      </PatternsProvider>
    </SettingsStoreProvider>,
  )
  await expect.poll(() => print.mock.calls.length, { timeout: 10_000 }).toBe(1)
  const pages = elementsIn(document, '[data-slot=song-print] [data-slot=sheet-page]', HTMLElement)
  expect(pages).toHaveLength(1)
  expect(pages[0]?.textContent).toMatch(/Sonata[^]*Adagio/)
  expect(pages[0]?.querySelectorAll('g.system')).toHaveLength(2)
  print.mockRestore()
})
