import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { cloneElement } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import type { PieceMusic } from '@/entities/piece'
import { createEditorStore, placesIn, readDraft, tapsIn, type Layer } from '@/features/score-editor'
import { stubBox } from '@/shared/test/layout'
import { stubResizeObserver } from '@/shared/test/resize'
import { stubMatchMedia } from '@/shared/test/match-media'
import { loadScoreView } from '@/shared/ui'
import { labelRow } from '@/shared/ui/score'
import { PRINT_SCALE } from '@/shared/lib'
import type { EditPrinted, Printed } from '../model/printed'
import { ScoreSheet } from './ScoreSheet'

const B = TICKS_PER_BEAT

const canvasY = (region: HTMLElement) =>
  Number(
    /translate\(-?[\d.]+px, (-?[\d.]+)px\)/.exec(
      (region.firstElementChild as HTMLElement).style.transform,
    )?.[1] ?? Number.NaN,
  )

const writtenMusic = {
  key: 'G',
  meter: '4/4',
  tempo: 90,
  pattern: 'r1',
  sections: [
    { kind: 'verse', lines: ['G C-D', 'Em'] },
    { kind: 'chorus', lines: ['C D'] },
  ],
  staves: [{ notes: 'B4/4 | C5/2 A4/2' }],
  hands: { lh: 'r/4 | r/4 | E3/4 | r/4 | r/4' },
} as const satisfies PieceMusic
const draft = readDraft(writtenMusic)

const editing =
  (edited: (printed: Printed) => void): EditPrinted =>
  (printed, trigger) =>
    cloneElement(trigger, { onClick: () => edited(printed) })

const sheet = (
  layer: Layer,
  onPlace = vi.fn(),
  chordNames = true,
  edited = vi.fn(),
  onDeselect = vi.fn(),
) =>
  render(
    <ScoreSheet
      draft={draft}
      caret={4 * B}
      layer={layer}
      tapsOf={(to) => tapsIn(createEditorStore(draft, vi.fn()).getState(), to)}
      selection={null}
      onPlace={onPlace}
      onReach={vi.fn()}
      onDeselect={onDeselect}
      placesOf={(to) => placesIn(createEditorStore(draft, vi.fn()).getState(), to)}
      chordNames={chordNames}
      edit={editing(edited)}
      title={() => null}
    />,
  )

describe('ScoreSheet', () => {
  beforeAll(loadScoreView)

  it('names each section in the labels’ row at its first bar, no heading over its lines (ADR 0097)', async () => {
    const user = userEvent.setup()
    const edited = vi.fn()
    sheet('chords', vi.fn(), true, edited)
    expect(await screen.findByRole('button', { name: 'Bar 2: C D' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bar 5: D' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Verse' })).not.toBeInTheDocument()
    const chorus = screen.getByRole('button', { name: 'Chorus' })
    expect(chorus.closest('[data-slot="line-labels"]')).not.toBeNull()
    await user.click(chorus)
    expect(edited).toHaveBeenLastCalledWith({ kind: 'section', section: 1 })
    await user.click(screen.getByRole('button', { name: 'Verse' }))
    expect(edited).toHaveBeenLastCalledWith({ kind: 'section', section: 0 })
  })

  it.each([
    ['page', 1],
    ['panorama', 0],
  ] as const)(
    'prints the title it is given at the sheet’s head on a page, none in panorama, as Sibelius: %s',
    async (view, titles) => {
      render(
        <ScoreSheet
          draft={draft}
          caret={0}
          layer="rh"
          tapsOf={() => []}
          selection={null}
          onPlace={vi.fn()}
          onReach={vi.fn()}
          onDeselect={vi.fn()}
          placesOf={() => []}
          chordNames
          edit={editing(vi.fn())}
          view={view}
          title={() => <h1>Morning</h1>}
        />,
      )
      await screen.findAllByRole('button', { name: /^Bar 1/ })
      const sheet = screen.getByRole('region', { name: 'Score' })
      expect(within(sheet).queryAllByRole('heading', { level: 1, name: 'Morning' })).toHaveLength(
        titles,
      )
    },
  )

  it('names the staves in full at the first line’s head, the piano short after, a nameless one by its role or place, muted (ADR 0114, 0097, R34)', async () => {
    sheet('staff0')
    const names = (line: Element | undefined) =>
      [...(line?.querySelectorAll('[data-slot="score"] g.label') ?? [])]
        .map((label) => label.textContent?.trim())
        .sort()
    await waitFor(() => {
      const lines = [...document.querySelectorAll('[data-slot="sheet-line"]')]
      expect(lines).toHaveLength(3)
      expect(names(lines[0])).toEqual(['Melody', 'Piano'])
      expect(lines.slice(1).map(names)).toEqual([['Pno.'], ['Pno.']])
    })
    const placeholder = document.querySelector('[data-slot="score"] g.label [font-style="italic"]')
    expect(placeholder?.textContent?.trim()).toBe('Melody')
  })

  it('names each staff by its own name, over the piano (ADR 0097)', async () => {
    const named = readDraft({
      ...writtenMusic,
      staves: [
        { name: 'Voice', notes: 'B4/4 | C5/2 A4/2' },
        { clef: 'bass', notes: 'G2/4' },
      ],
    })
    render(
      <ScoreSheet
        draft={named}
        caret={0}
        layer="rh"
        tapsOf={() => []}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={() => []}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
      />,
    )
    await screen.findAllByRole('button', { name: 'Voice' })
    const [first] = document.querySelectorAll<HTMLElement>('[data-slot="sheet-line"]')
    if (!first) throw new Error('the first line')
    expect(within(first).getByRole('button', { name: 'Voice' })).toBeInTheDocument()
    expect(within(first).getByRole('button', { name: 'Staff 2' })).toBeInTheDocument()
    expect(within(first).getByRole('button', { name: 'Piano staves' })).toBeInTheDocument()
    const drawn = [...(first?.querySelectorAll('g.staff') ?? [])]
    expect([...new Set(drawn.map((staff) => staff.getAttribute('data-staff')))]).toEqual([
      'staff0',
      'staff1',
      'treble',
      'bass',
    ])
  })

  it('puts a button over each staff’s name, opening what edits that staff (ADR 0114)', async () => {
    const user = userEvent.setup()
    const edited = vi.fn()
    sheet('staff0', vi.fn(), true, edited)
    const [melody] = await screen.findAllByRole('button', { name: 'Melody' })
    if (!melody) throw new Error('the Melody name')
    await user.click(melody)
    expect(edited).toHaveBeenLastCalledWith({ kind: 'staff', staves: 'staff0' })
    const pianos = screen.getAllByRole('button', { name: 'Piano staves' })
    expect(pianos).toHaveLength(3)
    for (const piano of pianos) {
      edited.mockClear()
      await user.click(piano)
      expect(edited).toHaveBeenLastCalledWith({ kind: 'staff', staves: 'piano' })
    }
  })

  it('draws one piano staff alone where the View hides the other (ADR 0114)', async () => {
    render(
      <ScoreSheet
        draft={draft}
        caret={0}
        layer="rh"
        tapsOf={() => []}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={() => []}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
        hidden={['bass']}
      />,
    )
    await waitFor(() =>
      expect(
        document.querySelectorAll('[data-slot="score"] g.staff[data-staff="treble"]').length,
      ).toBeGreaterThan(0),
    )
    expect(
      document.querySelectorAll('[data-slot="score"] g.staff[data-staff="bass"]'),
    ).toHaveLength(0)
    expect(
      document.querySelectorAll('[data-slot="score"] g.staff[data-staff="staff0"]').length,
    ).toBeGreaterThan(0)
  })

  it('writes the line double-clicked in its bar’s own key: F♯ on the F line where a section is in E', async () => {
    const changing = readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [
        { kind: 'verse', lines: ['C'] },
        { kind: 'chorus', key: 'E', lines: ['E'] },
      ],
      hands: { rh: 'r/4 | r/4', lh: 'r/4 | r/4' },
    })
    const onWrite = vi.fn()
    render(
      <ScoreSheet
        draft={changing}
        caret={0}
        layer="rh"
        tapsOf={() => []}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={() => []}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
        onWrite={onWrite}
        view="panorama"
      />,
    )
    const chorus = await screen.findByRole('button', { name: 'Bar 2: E' })
    fireEvent.doubleClick(chorus, { clientY: 69, detail: 2 })
    expect(onWrite).toHaveBeenCalledWith(4 * B, 'rh', 78)
    fireEvent.doubleClick(screen.getByRole('button', { name: 'Bar 1: C' }), {
      clientY: 69,
      detail: 2,
    })
    expect(onWrite).toHaveBeenLastCalledWith(0, 'rh', 77)
  })

  it('opens the chord-symbol field where the chord row is clicked, Shift choosing the bars (ADR 0096)', async () => {
    const user = userEvent.setup()
    const onPlace = vi.fn()
    const onField = vi.fn()
    render(
      <ScoreSheet
        draft={draft}
        caret={4 * B}
        layer="chords"
        tapsOf={(to) => tapsIn(createEditorStore(draft, vi.fn()).getState(), to)}
        selection={null}
        onPlace={onPlace}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={(to) => placesIn(createEditorStore(draft, vi.fn()).getState(), to)}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
        onField={onField}
      />,
    )
    await user.click(await screen.findByRole('button', { name: 'Bar 3: Em' }))
    expect(onField).toHaveBeenLastCalledWith({ kind: 'chord' }, 8 * B, 'chords')
    expect(onPlace).not.toHaveBeenCalled()
    await user.keyboard('{Shift>}')
    await user.click(screen.getByRole('button', { name: 'Bar 4: C' }))
    expect(onPlace).toHaveBeenLastCalledWith(12 * B, 'chords', true)
    expect(onField).toHaveBeenCalledTimes(1)
  })

  it.each(['page', 'panorama'] as const)(
    'puts the open field’s place over the chord row at the caret’s beat, on its line, %s (ADR 0096)',
    async (view) => {
      const anchors: (HTMLElement | null)[] = []
      render(
        <ScoreSheet
          draft={draft}
          caret={10 * B}
          layer="chords"
          tapsOf={() => []}
          selection={null}
          onPlace={vi.fn()}
          onReach={vi.fn()}
          onDeselect={vi.fn()}
          placesOf={() => []}
          chordNames
          edit={editing(vi.fn())}
          title={() => null}
          view={view}
          field={{ kind: 'chord' }}
          fieldAnchor={(element) => {
            anchors.push(element)
          }}
        />,
      )
      await screen.findAllByRole('button', { name: /^Bar 3/ })
      await waitFor(() => expect(anchors.at(-1)).toBeInstanceOf(HTMLElement))
      const anchor = anchors.at(-1)
      const lines = [...document.querySelectorAll('[data-slot="sheet-line"]')]
      expect(anchor?.closest('[data-slot="sheet-line"]')).toBe(
        view === 'panorama' ? lines[0] : lines[1],
      )
      expect(anchor).toHaveAttribute('data-slot', 'field-anchor')
      expect(anchor?.style.top).toMatch(/^-\d/)
    },
  )

  it('puts the Lyrics field’s place on the syllable printed, and opens it from a tap on the syllable (ADR 0096)', async () => {
    const user = userEvent.setup()
    const sung = readDraft({
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G C'] }],
      staves: [{ notes: 'B4/4 | C5/4' }],
      lyrics: ['One two'],
      hands: { rh: 'r/4 | r/4', lh: 'r/4 | r/4' },
    })
    const onField = vi.fn()
    const anchors: (HTMLElement | null)[] = []
    render(
      <ScoreSheet
        draft={sung}
        caret={4 * B}
        layer="staff0"
        tapsOf={() => []}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={() => []}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
        field={{ kind: 'lyrics', verse: 0 }}
        fieldAnchor={(element) => {
          anchors.push(element)
        }}
        onField={onField}
      />,
    )
    await waitFor(() => expect(anchors.at(-1)).toBeInstanceOf(HTMLElement))
    const place = anchors.at(-1)
    if (!place) throw new Error('the field’s place')
    const syllable = screen.getByRole('button', { name: 'Syllable, bar 2' })
    const px = (value: string) => Number.parseFloat(value)
    expect(px(syllable.style.left)).toBeLessThan(px(place.style.left))
    expect(px(syllable.style.top)).toBeLessThan(px(place.style.top))
    expect(px(syllable.style.left) + px(syllable.style.width)).toBeGreaterThan(
      px(place.style.left) + px(place.style.width),
    )
    await user.click(syllable)
    expect(onField).toHaveBeenLastCalledWith({ kind: 'lyrics', verse: 0 }, 4 * B, 'staff0')
  })

  it('numbers each line at its head but the first, a section’s name and the tempo beside it, its row only as tall as what it holds', async () => {
    sheet('rh', vi.fn(), false)
    await screen.findByRole('button', { name: 'Bar 1: G' })
    const rows = [...document.querySelectorAll<HTMLElement>('[data-slot="line-labels"]')]
    expect(rows.map((row) => row.textContent)).toEqual(['Verse \u{1D15F} = 90', '3', '4 Chorus'])
    expect(screen.getByRole('button', { name: 'Tempo: 90 BPM' })).toHaveTextContent(
      '\u{1D15F} = 90',
    )
    const bare = labelRow(false, PRINT_SCALE, true)
    expect(bare).toBeLessThan(labelRow(true, PRINT_SCALE, true))
    expect(rows.map((row) => row.style.height)).toEqual(rows.map(() => `${bare}px`))
  })

  it.each([
    ['page', 2],
    ['panorama', 1],
  ] as const)(
    'draws the notes chosen as one band on each line they are on, coloured, no caret with them, %s (ADR 0096)',
    async (view, lines) => {
      render(
        <ScoreSheet
          draft={draft}
          caret={0}
          layer="rh"
          tapsOf={() => []}
          selection={{ from: 0, to: 12 * B }}
          onPlace={vi.fn()}
          onReach={vi.fn()}
          onDeselect={vi.fn()}
          placesOf={() => []}
          chordNames
          edit={editing(vi.fn())}
          title={() => null}
          view={view}
        />,
      )
      await screen.findByRole('button', { name: 'Bar 1: G' })
      await waitFor(() =>
        expect(document.querySelectorAll('[data-slot="notes-chosen"]')).toHaveLength(lines),
      )
      for (const band of document.querySelectorAll('[data-slot="notes-chosen"]'))
        expect(band).toHaveAttribute('data-mark', 'band')
      await waitFor(() =>
        expect(document.querySelector('g.note.note-chosen')?.id).toMatch(/^n-treble-/),
      )
      expect(document.querySelector('[data-slot="caret"]')).toBeNull()
    },
  )

  it('writes a click over the staff into the tune when chord names are hidden', async () => {
    const user = userEvent.setup()
    const onPlace = vi.fn()
    sheet('staff0', onPlace, false)
    const [bar] = await screen.findAllByRole('button', { name: /^Bar 3/ })
    if (!bar) throw new Error('no bar')
    await user.click(bar)
    expect(onPlace).toHaveBeenCalledWith(8 * B, 'staff0', false)
  })

  it('puts a button over the tempo mark and each clef, key and time signature, edited there (ADR 0114)', async () => {
    stubMatchMedia({ dark: false, pointer: 'fine' })
    const user = userEvent.setup()
    const edited = vi.fn()
    sheet('staff0', vi.fn(), true, edited)
    await user.click(await screen.findByRole('button', { name: 'Tempo: 90 BPM' }))
    expect(edited).toHaveBeenLastCalledWith({ kind: 'tempo' })
    const [key] = await screen.findAllByRole('button', { name: 'Key signature, bar 1' })
    if (!key) throw new Error('no key signature')
    await user.click(key)
    expect(edited).toHaveBeenLastCalledWith({ kind: 'key', bar: 0 })
    const [time] = screen.getAllByRole('button', { name: 'Time signature, bar 1' })
    if (!time) throw new Error('no time signature')
    await user.click(time)
    expect(edited).toHaveBeenLastCalledWith({ kind: 'time', bar: 0 })
    await user.click(screen.getByRole('button', { name: 'Clef, Lower staff, bar 3' }))
    expect(edited).toHaveBeenLastCalledWith({ kind: 'clef', bar: 2, staff: 'bass' })
    await user.click(screen.getAllByRole('button', { name: 'Clef, Melody, bar 1' })[0]!)
    expect(edited).toHaveBeenLastCalledWith({ kind: 'clef', bar: 0, staff: 'staff0' })
    expect(screen.getAllByRole('button', { name: /^Clef, Upper staff/ })).toHaveLength(3)
  })

  it('makes a line’s head signs one target on a touch screen, too narrow to tap apart (R34, D1)', async () => {
    stubMatchMedia({ dark: false, pointer: 'coarse' })
    const user = userEvent.setup()
    const edited = vi.fn()
    sheet('staff0', vi.fn(), true, edited)
    const [head] = await screen.findAllByRole('button', {
      name: 'Clef, key and time, Upper staff, bar 1',
    })
    if (!head) throw new Error('no line head')
    await user.click(head)
    expect(edited).toHaveBeenLastCalledWith({
      kind: 'signs',
      bar: 0,
      staff: 'treble',
      signs: [
        { kind: 'clef', bar: 0, staff: 'treble' },
        { kind: 'key', bar: 0 },
        { kind: 'time', bar: 0 },
      ],
    })
    expect(screen.queryByRole('button', { name: 'Key signature, bar 1' })).not.toBeInTheDocument()
  })

  it('stands what is printed over the grip of the caret’s notes, a tap on a sign beside them opening it', async () => {
    stubMatchMedia({ dark: false, pointer: 'fine' })
    render(
      <ScoreSheet
        draft={draft}
        caret={0}
        layer="staff0"
        tapsOf={(to) => tapsIn(createEditorStore(draft, vi.fn()).getState(), to)}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={(to) => placesIn(createEditorStore(draft, vi.fn()).getState(), to)}
        chordNames
        edit={editing(vi.fn())}
        title={() => null}
        onDrag={vi.fn()}
      />,
    )
    const [time] = await screen.findAllByRole('button', { name: 'Time signature, bar 1' })
    const grip = document.querySelector('[data-slot="note-grip"]')
    if (!time || !grip) throw new Error('the first note is a grip, the time signature a button')
    for (const printed of [time, screen.getByRole('button', { name: 'Melody' })]) {
      expect(grip.compareDocumentPosition(printed) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('chooses nothing on empty staff beside a note, and a bar’s start where its row writes nothing (ADR 0096)', async () => {
    const onPlace = vi.fn()
    const onDeselect = vi.fn()
    sheet('staff0', onPlace, false, vi.fn(), onDeselect)
    const click = async (name: RegExp, x: number) => {
      const [bar] = await screen.findAllByRole('button', { name })
      if (!bar) throw new Error('no bar')
      vi.spyOn(bar, 'offsetWidth', 'get').mockReturnValue(400)
      stubBox(bar, { width: 400, height: 200 })
      fireEvent.click(bar, { clientX: x, clientY: 30, detail: 1 })
    }
    await click(/^Bar 1/, 399)
    expect(onPlace).not.toHaveBeenCalled()
    expect(onDeselect).toHaveBeenCalledTimes(1)
    await click(/^Bar 3/, 5)
    expect(onPlace).toHaveBeenLastCalledWith(8 * B, 'staff0', false)
  })

  it('marks the caret as a line on its staff, on notes and in an empty bar, never a box (ADR 0096)', async () => {
    sheet('staff0')
    await waitFor(() =>
      expect(document.querySelector('[data-slot="caret"]')).toHaveAttribute('data-mark', 'line'),
    )
    sheet('lh')
    await waitFor(() =>
      expect(document.querySelectorAll('[data-slot="caret"]')[1]).toHaveAttribute(
        'data-mark',
        'line',
      ),
    )
    expect(document.querySelector('[data-mark="band"]')).toBeNull()
  })

  it('prints the fingers written on the notes where the View shows them, a chord’s each on its own note (ADR 0096)', async () => {
    const fingered = readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['C'] }],
      hands: { rh: 'C4^1+E4^3+G4^5/4', lh: 'C3^5/4' },
    })
    render(
      <ScoreSheet
        draft={fingered}
        caret={0}
        layer="rh"
        tapsOf={() => []}
        selection={null}
        onPlace={vi.fn()}
        onReach={vi.fn()}
        onDeselect={vi.fn()}
        placesOf={() => []}
        chordNames
        fingers
        edit={editing(vi.fn())}
        title={() => null}
      />,
    )
    await waitFor(() =>
      expect(
        [...document.querySelectorAll('[data-slot="score"] g.fing')].map((g) =>
          g.textContent?.trim(),
        ),
      ).toEqual(['1', '3', '5', '5']),
    )
  })

  it('colours the notes at the caret on its staff as the ones chosen', async () => {
    sheet('staff0')
    await waitFor(() => expect(document.querySelector('g.note.note-chosen')).toBeInTheDocument())
    expect(document.querySelector('g.note.note-chosen')?.id).toMatch(/^n-staff0-/)
  })

  it('opens where it is with the caret’s line in sight, and brings a line the caret moves onto into view', async () => {
    stubResizeObserver({ width: 804, height: 305 })
    const props = {
      draft,
      layer: 'chords' as const,
      tapsOf: () => [],
      selection: null,
      onPlace: vi.fn(),
      onReach: vi.fn(),
      onDeselect: vi.fn(),
      placesOf: () => [],
      chordNames: true,
      edit: editing(vi.fn()),
      title: () => null,
    }
    const { rerender } = render(<ScoreSheet {...props} caret={4 * B} />)
    await screen.findByRole('button', { name: 'Bar 2: C D' })
    const region = screen.getByRole('region', { name: /^Pages/ })
    const pages = region.firstElementChild as HTMLElement
    stubBox(pages, { top: 0, width: 842, height: 1200 })
    const lines = [...document.querySelectorAll<HTMLElement>('[data-slot="sheet-line"]')]
    lines.forEach((line, index) =>
      stubBox(line, { top: 100 + 400 * index, width: 700, height: 120 }),
    )
    await act(async () => {})
    const opened = canvasY(region)
    rerender(<ScoreSheet {...props} caret={12 * B} />)
    await act(async () => {})
    expect(canvasY(region)).toBeLessThan(opened)
  })

  it.each(['page', 'panorama'] as const)(
    'draws the playhead on the line Play is on, over its staves, apart from the caret, %s (ADR 0096)',
    async (view) => {
      const props = {
        draft,
        caret: 0,
        layer: 'rh' as const,
        tapsOf: () => [],
        selection: null,
        onPlace: vi.fn(),
        onReach: vi.fn(),
        onDeselect: vi.fn(),
        placesOf: () => [],
        chordNames: true,
        edit: editing(vi.fn()),
        title: () => null,
        view,
      }
      const { rerender } = render(
        <ScoreSheet {...props} playhead={{ tick: 8 * B, clock: () => null }} />,
      )
      await screen.findAllByRole('button', { name: /^Bar 3/ })
      await waitFor(() =>
        expect(document.querySelectorAll('[data-slot="playhead"]')).toHaveLength(1),
      )
      const playhead = document.querySelector('[data-slot="playhead"]')
      const lines = [...document.querySelectorAll('[data-slot="sheet-line"]')]
      expect(playhead?.closest('[data-slot="sheet-line"]')).toBe(
        view === 'panorama' ? lines[0] : lines[1],
      )
      expect(lines[0]?.querySelector('[data-slot="caret"]')).not.toBeNull()
      rerender(<ScoreSheet {...props} playhead={null} />)
      expect(document.querySelector('[data-slot="playhead"]')).toBeNull()
    },
  )
})
