import { stubMatchMedia } from '@/shared/test/match-media'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { pickMenu } from '@/shared/test/pickers'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { openMenu, recordTake } from '@/app/testing/editor-gear'
import { renderApp } from '@/app/testing/render-app'
import {
  isDegreePiece,
  musicOf,
  pieceById,
  PIECES_STORAGE_KEY,
  PIECES_VERSION,
} from '@/entities/piece'
import { chartStart } from '@/features/edit-piece'
import { readDraft } from '@/features/score-editor'
import {
  setKeyboard,
  setPlayback,
  setPracticeToggle,
  setScoreView,
} from '@/features/set-preference'
import { createMemoryStorage, LANDSCAPE_PHONE } from '@/shared/lib'
import { midi, note } from '@/shared/lib/music'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { arrangeDraft } from '../model/arrange-draft'

const SONG = {
  id: 'my-1',
  title: 'Morning',
  added: '2026-11-01T09:00:00.000Z',
  key: 'G',
  meter: '4/4',
  tempo: 90,
  pattern: 'r1',
  sections: [{ kind: 'verse', lines: ['G G G G'] }],
}
const EMPTY_TUNE = 'r/4 | r/4 | r/4 | r/4'
const SILENT_HANDS = { rh: EMPTY_TUNE, lh: EMPTY_TUNE }
const withSong = (music: object = {}) => {
  const storage = createMemoryStorage()
  storage.setItem(
    PIECES_STORAGE_KEY,
    JSON.stringify({
      state: { songs: [{ ...SONG, ...music }], nextSong: 2 },
      version: PIECES_VERSION,
    }),
  )
  return storage
}
async function chordFieldAt(user: ReturnType<typeof userEvent.setup>, bar: number) {
  await user.click(await screen.findByRole('button', { name: new RegExp(`^Bar ${bar}(:|$)`) }))
  return screen.findByRole('textbox', { name: 'Chord symbol' })
}

async function toChordRow(user: ReturnType<typeof userEvent.setup>) {
  await chordFieldAt(user, 1)
  await user.keyboard('{Escape}')
}

async function writeChord(user: ReturnType<typeof userEvent.setup>, bar: number, symbol: string) {
  const field = await chordFieldAt(user, bar)
  await user.clear(field)
  await user.type(field, `${symbol}{Enter}`)
  await user.keyboard('{Escape}')
}

async function openCategory(user: ReturnType<typeof userEvent.setup>, category: string) {
  await screen.findByRole('region', { name: 'Editor panel' })
  const strip = screen.queryByRole('tablist', { name: 'Palette categories' })
  if (strip) await user.click(within(strip).getByRole('tab', { name: category }))
  const region = await screen.findByRole('region', { name: category })
  const title = within(region).queryByRole('button', { name: category, expanded: false })
  if (title) await user.click(title)
  return region
}

async function tapPrinted(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  category: string,
) {
  const [sign] = await screen.findAllByRole('button', { name }, { timeout: 4000 })
  if (!sign) throw new Error(`no ${name}`)
  await user.click(sign)
  return screen.findByRole('region', { name: category })
}

async function tapIn(user: ReturnType<typeof userEvent.setup>, category: string, key: string) {
  const section = await openCategory(user, category)
  await user.click(within(section).getByRole('button', { name: key }))
  return section
}

async function openView(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'View' }))
  return screen.findByRole('dialog', { name: /^View/ })
}

const songOf = <Song extends { id: string }>(state: { songs: readonly Song[] }) =>
  state.songs.find((song) => song.id === 'my-1')

const sizedAs = (query: string) =>
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media === query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))

const shownText = (control: Element) => {
  const seen = control.cloneNode(true) as Element
  seen.querySelectorAll('.sr-only').forEach((hidden) => hidden.remove())
  return seen.textContent?.trim() ?? ''
}

const spokenOf = (control: HTMLElement) =>
  [...control.childNodes]
    .filter((node) => !(node instanceof Element && node.hasAttribute('aria-hidden')))
    .map((node) => node.textContent)
    .join('')

const tabsIn = (strip: HTMLElement) => within(strip).getAllByRole('tab').map(spokenOf)

const typeInPlace = (field: HTMLElement, text: string) => {
  const typed = field.firstChild
  if (!typed) throw new Error('the field’s text')
  typed.nodeValue = text
}

const transport = () => screen.getByRole('toolbar', { name: 'Transport' })

const bandOf = () => {
  const band = document.querySelector<HTMLElement>('header[data-band]')
  if (!band) throw new Error('the band')
  return band
}

const namesIn = (toolbar: HTMLElement) =>
  within(toolbar)
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label') ?? button.textContent)

describe('the score editor', () => {
  beforeEach(() => void stubMatchMedia({ dark: false, pointer: 'fine' }))
  it('opens on the upper staff of a song with no tune, Ctrl+Alt with the arrows choosing the row it writes', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong({ hands: SILENT_HANDS }) })
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff · Bar 1/),
    )
    const palette = screen.getByRole('region', { name: 'Editor panel' })
    expect(within(palette).queryByRole('radiogroup', { name: 'Voice' })).not.toBeInTheDocument()
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lower staff · Bar 1/)
    await user.keyboard('{Control>}{Alt>}{ArrowUp}{ArrowUp}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Chord symbols · /)
    expect(within(palette).getByRole('group', { name: 'Note value' })).toBeInTheDocument()
  }, 30_000)

  it('prints the title at the sheet’s head, typed where it prints, Escape putting it back (R32-B, Flat’s)', async () => {
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const sheet = await screen.findByRole('region', { name: 'Score' })
    const heading = within(sheet).getByRole('heading', { level: 1, name: 'Morning' })
    const field = within(heading).getByRole('textbox', { name: 'Title' })
    typeInPlace(field, 'Evening')
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(field).toHaveTextContent(/^Morning$/)
    expect(songOf(piecesStore.getState())).toMatchObject({ title: 'Morning' })
    typeInPlace(field, '  Evening  ')
    fireEvent.blur(field)
    await waitFor(() => expect(songOf(piecesStore.getState())).toMatchObject({ title: 'Evening' }))
    expect(within(sheet).getByRole('heading', { level: 1, name: 'Evening' })).toBeInTheDocument()
  })

  it('opens each staff’s menu from its name: a staff renamed, added and taken away, the piano hidden and shown (ADR 0114, 0097)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/4 | r/4 | r/4 | r/4' }], hands: SILENT_HANDS }),
    })
    const open = async (staff: string) =>
      user.click(await screen.findByRole('button', { name: staff }, { timeout: 4000 }))
    const menu = async (staff: string, action: string) => {
      await open(staff)
      await user.click(await screen.findByRole('menuitem', { name: action }))
    }
    const staves = () => songOf(piecesStore.getState())?.staves
    await menu('Piano staves', 'Hide piano')
    await waitFor(() => expect(songOf(piecesStore.getState())).toMatchObject({ leadSheet: true }))
    expect(songOf(piecesStore.getState())).toMatchObject({ hands: SILENT_HANDS })
    await open('Melody')
    await user.click(await screen.findByRole('menuitem', { name: 'Show piano' }))
    await open('Melody')
    expect(await screen.findByRole('menuitem', { name: 'Remove' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(songOf(piecesStore.getState())).not.toHaveProperty('leadSheet'))
    await menu('Melody', 'Rename')
    const name = await screen.findByRole('textbox', { name: 'Staff name' })
    await user.type(name, 'Voice{Enter}')
    await waitFor(() => expect(staves()).toEqual([{ name: 'Voice', notes: 'B4/4' }]))
    await menu('Voice', 'Add staff below')
    await waitFor(() => expect(staves()).toHaveLength(2))
    await menu('Staff 2', 'Remove')
    await waitFor(() => expect(staves()).toHaveLength(1))
    await menu('Voice', 'Remove')
    await waitFor(() => expect(songOf(piecesStore.getState())).not.toHaveProperty('staves'))
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(staves()).toEqual([{ name: 'Voice', notes: 'B4/4' }]))
    await user.click(screen.getByRole('button', { name: 'Redo' }))
    await waitFor(() => expect(songOf(piecesStore.getState())).not.toHaveProperty('staves'))
    await menu('Piano staves', 'Add staff above the piano')
    await waitFor(() => expect(staves()).toEqual([{ notes: 'r/4' }]))
  }, 30_000)

  it('opens a new song on empty bars, nothing written in either staff, as a new score (ADR 0114)', async () => {
    const user = userEvent.setup()
    const made = chartStart({ tonic: note('G'), minor: false }, '4/4')
    await renderApp('/edit/my-1', { storage: withSong(made) })
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff · Bar 1, beat 1 · rest$/),
    )
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lower staff · Bar 1, beat 1 · rest$/)
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lower staff · Bar 1, beat 1.5 · rest$/)
  })

  it('opens its sheet folded, Flat’s: the note row over the category tabs, a tab opening the sheet on its section (R31-E)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const palette = await screen.findByRole('region', { name: 'Editor panel' })
    const kinds = within(palette).getByRole('tablist', { name: 'Palette categories' })
    const row = within(palette).getByRole('group', { name: 'Note input' })
    expect(within(row).getByRole('group', { name: 'Note value' })).toBeInTheDocument()
    for (const name of ['Rest', 'Dotted', 'Tie', 'Triplet', 'Natural', 'Sharp', 'Flat'])
      expect(within(row).getByRole('button', { name })).toBeInTheDocument()
    expect(within(palette).getByRole('button', { name: 'Recently used' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(within(kinds).getAllByRole('tab').map(spokenOf)).toEqual([
      'Note',
      'Accidentals and pitch',
      'Articulations',
      'Clef',
      'Key signature',
      'Time signature',
      'Tempo',
      'Dynamics',
      'Ornaments',
      'Barlines and repeats',
      'Bars',
      'Holds and pauses',
      'Playing techniques',
      'Lines',
      'Comments',
      'Text',
    ])
    expect(within(palette).queryByRole('region', { name: 'Note' })).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Keyboard' })).toBeInTheDocument()
    await user.click(within(kinds).getByRole('tab', { name: 'Accidentals and pitch' }))
    expect(within(kinds).getByRole('tab', { name: 'Accidentals and pitch' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    const pitch = within(palette).getByRole('region', { name: 'Accidentals and pitch' })
    expect(within(pitch).getByRole('button', { name: 'Octave up' })).toBeInTheDocument()
    expect(
      within(pitch).getByRole('button', { name: 'Accidentals and pitch', expanded: true }),
    ).toBeInTheDocument()
    expect(settingsStore.getState().paletteFolded).toBe(false)
    expect(screen.queryByRole('group', { name: 'Keyboard' })).not.toBeInTheDocument()
    expect(settingsStore.getState().keyboard.folded).toBe(false)
    await user.click(
      within(palette).getAllByRole('button', { name: 'Fold the palette' })[0] ?? palette,
    )
    expect(settingsStore.getState().paletteFolded).toBe(true)
    expect(within(palette).queryByRole('region', { name: 'Accidentals and pitch' })).toBeNull()
    expect(within(palette).getByRole('group', { name: 'Note input' })).toBeInTheDocument()
  })

  it('opens on an empty tune’s staff the song was given, and keeps it (ADR 0114)', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}')
    await user.keyboard('a')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ staves: [{ notes: 'r/4' }] }),
    )
  })

  it('writes the note on the line double-clicked, and moves it by the key’s notes as it is dragged', async () => {
    const user = userEvent.setup()
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    act(() => setScoreView(settingsStore, { layout: 'panorama' }))
    const bar = await screen.findByRole('button', { name: /^Bar 1:/ }, { timeout: 4000 })
    fireEvent.click(bar, { clientY: 73, detail: 1 })
    fireEvent.doubleClick(bar, { clientY: 73, detail: 2 })
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: expect.stringMatching(/^F#5\/1/) },
      }),
    )
    await user.keyboard('{ArrowLeft}')
    const grip = document.querySelector('[data-slot="note-grip"]')
    if (!grip) throw new Error('the note at the caret is a grip')
    fireEvent.pointerDown(grip, { clientY: 100, pointerId: 1 })
    fireEvent.pointerMove(grip, { clientY: 92, pointerId: 1 })
    fireEvent.pointerUp(grip, { clientY: 92, pointerId: 1 })
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: expect.stringMatching(/^A5\/1/) },
      }),
    )
  })

  it('keeps its sheet expanded for every song, as the learner left it', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    await user.click(
      screen.getAllByRole('button', { name: 'Open the palette' })[0] ?? document.body,
    )
    expect(settingsStore.getState().paletteFolded).toBe(false)
    expect(screen.getAllByRole('button', { name: 'Fold the palette' }).length).toBeGreaterThan(0)
  })

  it('opens its palette dragged up by its grab handle, and folds it at a tap, as Flat’s sheet', async () => {
    await renderApp('/edit/my-1', { storage: withSong() })
    const palette = await screen.findByRole('region', { name: 'Editor panel' })
    const grip = palette.querySelector('[data-slot="palette-grip"]')
    if (!grip) throw new Error('no grab handle')
    fireEvent.pointerDown(grip, { clientY: 500, pointerId: 1 })
    fireEvent.pointerMove(grip, { clientY: 440, pointerId: 1 })
    fireEvent.pointerUp(grip, { clientY: 440, pointerId: 1 })
    expect(
      (await screen.findAllByRole('button', { name: 'Fold the palette' })).length,
    ).toBeGreaterThan(0)
    fireEvent.pointerDown(grip, { clientY: 300, pointerId: 1 })
    fireEvent.pointerUp(grip, { clientY: 301, pointerId: 1 })
    expect(
      (await screen.findAllByRole('button', { name: 'Open the palette' })).length,
    ).toBeGreaterThan(0)
  })

  it('docks its palette as a panel at the sheet’s left where there is room: every section stacked, each folding by its title (R32-C, Flat’s)', async () => {
    const user = userEvent.setup()
    sizedAs('(min-width: 48rem)')
    await renderApp('/edit/my-1', { storage: withSong() })
    const palette = await screen.findByRole('region', { name: 'Editor panel' })
    expect(palette.closest('aside')?.nextElementSibling).toContainElement(
      screen.getByRole('region', { name: 'Score' }),
    )
    const notes = within(palette).getByRole('region', { name: 'Note' })
    expect(within(notes).getByRole('button', { name: 'Replace' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open the palette' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Fold the palette' })).not.toBeInTheDocument()
    for (const name of ['Bars', 'Key signature', 'Time signature', 'Text'])
      expect(within(palette).getByRole('region', { name })).toBeInTheDocument()
    const title = within(notes).getByRole('button', { name: 'Note', expanded: true })
    await user.click(title)
    expect(within(notes).queryByRole('button', { name: 'Replace' })).not.toBeInTheDocument()
    await user.click(within(notes).getByRole('button', { name: 'Note', expanded: false }))
    expect(within(notes).getByRole('button', { name: 'Replace' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Piano keys' })).toBeInTheDocument()
  })

  it('shows and hides the keys from the band’s Piano keys, Off among its pianos (R34)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const piano = async (choice: string) => {
      await user.click(await screen.findByRole('button', { name: 'Piano keys' }))
      const sheet = await screen.findByRole('dialog', { name: /^Piano keys/ })
      const pianos = within(sheet).getByRole('radiogroup', { name: 'Piano' })
      await user.click(within(pianos).getByRole('radio', { name: choice }))
      await user.keyboard('{Escape}')
      await waitFor(() => expect(sheet).not.toBeInTheDocument())
    }
    expect(await screen.findByRole('group', { name: 'Keyboard' })).toBeInTheDocument()
    await piano('Off')
    expect(settingsStore.getState().keyboard.folded).toBe(true)
    expect(screen.queryByRole('group', { name: 'Keyboard' })).not.toBeInTheDocument()
    await piano('3D')
    expect(settingsStore.getState().keyboard.folded).toBe(false)
    expect(await screen.findByRole('group', { name: 'Keyboard' })).toBeInTheDocument()
  })

  it('says the song is gone once another tab deletes it, keeping no take for it', async () => {
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    act(() => piecesStore.setState({ songs: [] }))
    expect(await screen.findByRole('link', { name: 'Go to Songs' })).toBeInTheDocument()
  })

  it('types, steps ±1 and ±10, chooses the beat, saves the tempo mark with its words (A34)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await user.click(
      await screen.findByRole('button', { name: 'Tempo: 90 BPM' }, { timeout: 4000 }),
    )
    const tempo = await screen.findByRole('dialog', { name: 'Tempo' })
    const bpm = within(tempo).getByRole('textbox', { name: 'BPM' })
    expect(bpm).toHaveValue('90')
    expect(within(tempo).getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.click(bpm)
    await user.keyboard('{ArrowUp}')
    expect(bpm).toHaveValue('91')
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}')
    expect(bpm).toHaveValue('101')
    await user.clear(bpm)
    await user.type(bpm, '83{Enter}')
    expect(bpm).toHaveValue('83')
    await user.click(within(tempo).getByRole('button', { name: 'One beat a minute slower' }))
    expect(bpm).toHaveValue('82')
    expect(songOf(piecesStore.getState())).toMatchObject({ tempo: 90 })
    await pickMenu(user, 'Beat', 'Eighth note')
    expect(bpm).toHaveValue('82')
    await pickMenu(user, 'Tempo text', 'Andante')
    await user.click(within(tempo).getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        tempo: 41,
        tempoUnit: '8',
        tempoText: 'Andante',
      }),
    )
  })

  it('adds a tempo change at the caret from Measure’s Tempo, and deletes it (R32-C, Flat’s)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/4 | A4/4 | G4/4 | F#4/4' }] }),
    })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    const text = await openCategory(user, 'Tempo')
    await user.click(within(text).getByRole('button', { name: 'Tempo change' }))
    const change = await screen.findByRole('dialog', { name: 'Tempo change' })
    expect(within(change).queryByRole('button', { name: /^Beat/ })).not.toBeInTheDocument()
    expect(within(change).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
    const bpm = within(change).getByRole('textbox', { name: 'BPM' })
    await user.clear(bpm)
    await user.type(bpm, '120{Enter}')
    await user.click(within(change).getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/4[tempo:120] | A4/4 | G4/4 | F#4/4' }],
      }),
    )
    await user.click(within(text).getByRole('button', { name: 'Tempo change' }))
    const again = await screen.findByRole('dialog', { name: 'Tempo change' })
    await user.click(within(again).getByRole('button', { name: 'Delete' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/4 | A4/4 | G4/4 | F#4/4' }],
      }),
    )
  })

  it('changes the song’s key at its first key signature, a later section’s from its own (ADR 0114)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({
        sections: [
          { kind: 'verse', lines: ['G G G G'] },
          { kind: 'chorus', lines: ['C C C C'] },
        ],
      }),
    })
    const song = await tapPrinted(user, 'Key signature, bar 1', 'Key signature')
    await user.click(within(song).getByRole('button', { name: /^A major/ }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        key: 'A',
        sections: [{ lines: ['A A A A'] }, { lines: ['D D D D'] }],
      }),
    )
    const change = await tapPrinted(user, 'Key signature, bar 5', 'Key signature')
    await user.click(within(change).getByRole('button', { name: /^D major/ }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        key: 'A',
        sections: [{ lines: ['A A A A'] }, { key: 'D', lines: ['D D D D'] }],
      }),
    )
  })

  it('changes key from the caret’s section on in the palette, the song’s own in its first (ADR 0114)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    const key = await openCategory(user, 'Key signature')
    const here = within(key).getByRole('group', { name: 'Key' })
    expect(within(here).getAllByRole('button')).toHaveLength(14)
    expect(within(here).getByRole('button', { name: 'G major / E minor' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(key).queryByRole('switch')).not.toBeInTheDocument()
    expect(within(key).queryByRole('radiogroup')).not.toBeInTheDocument()
    await user.click(within(here).getByRole('button', { name: 'D major / B minor' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        key: 'D',
        sections: [{ lines: ['D D D D'] }],
      }),
    )
  })

  it('changes time from the caret’s section on in the palette and where it is printed, the song’s in its first (ADR 0097)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({
        sections: [
          { kind: 'verse', lines: ['G G G G'] },
          { kind: 'chorus', lines: ['C C C C'] },
        ],
        hands: { rh: `${EMPTY_TUNE} | ${EMPTY_TUNE}`, lh: `${EMPTY_TUNE} | ${EMPTY_TUNE}` },
      }),
    })
    await user.click(await screen.findByRole('button', { name: 'Bar 5: C' }))
    await user.keyboard('{Escape}')
    const time = await openCategory(user, 'Time signature')
    expect(within(time).getByRole('button', { name: '4/4' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(time).queryByRole('button', { name: '6/8' })).not.toBeInTheDocument()
    await user.click(within(time).getByRole('button', { name: '3/4' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        meter: '4/4',
        sections: [{ lines: ['G G G G'] }, { kind: 'chorus', meter: '3/4', lines: ['C C C C'] }],
        hands: { lh: 'r/4 | r/4 | r/4 | r/4 | r/3 | r/3 | r/3 | r/3' },
      }),
    )
    const change = await tapPrinted(user, 'Time signature, bar 5', 'Time signature')
    await user.click(within(change).getByRole('button', { name: 'Customize' }))
    const custom = await screen.findByRole('dialog', { name: 'Customize time signature' })
    expect(within(custom).queryByRole('group', { name: 'Pickup' })).not.toBeInTheDocument()
    within(custom).getByRole('spinbutton', { name: 'Beats' }).focus()
    await user.keyboard('{ArrowUp}')
    await user.click(within(custom).getByRole('button', { name: 'Apply' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['G G G G'] }, { lines: ['C C C C'] }],
      }),
    )
    expect(piecesStore.getState().songs[0]?.sections[1]).not.toHaveProperty('meter')
  }, 30_000)

  it('puts a repeat round the caret’s bar from Barlines & repeats, saved in the chart', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    const repeats = await tapIn(user, 'Barlines and repeats', 'Start repeat')
    await user.click(within(repeats).getByRole('button', { name: 'End repeat' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['|: G :| G G G'] }],
      }),
    )
  })

  it('puts a jump and Fine on the caret’s bar from Barlines & repeats', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    const repeats = await tapIn(user, 'Barlines and repeats', 'Fine')
    await user.click(within(repeats).getByRole('button', { name: 'D.C. al Fine' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['G Fine DC.Fine G G G'] }],
      }),
    )
  })

  it('changes the caret’s staff’s clef from its bar on, from the palette’s Clef', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: SILENT_HANDS }),
    })
    fireEvent.click(await screen.findByRole('button', { name: /^Bar 1:/ }), {
      clientY: 400,
      detail: 1,
    })
    const clef = await openCategory(user, 'Clef')
    expect(within(clef).getByRole('button', { name: 'Bass clef' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(within(clef).getByRole('button', { name: 'Treble clef' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { lh: 'clef:treble r/4 | r/4 | r/4 | r/4' },
      }),
    )
    expect(within(clef).getByRole('button', { name: 'Treble clef' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(clef).queryByRole('radiogroup')).not.toBeInTheDocument()
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    await user.click(within(clef).getByRole('button', { name: 'Tenor clef' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { lh: 'clef:tenor r/4 | clef:treble r/4 | r/4 | r/4' },
      }),
    )
  })

  it('draws a crescendo over the bars chosen in one go, engraved as a hairpin', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = { ...SONG, staves: [{ notes: 'C4/1 D4/1 E4/1 F4/1 | G4/2 A4/2' }] }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { piecesStore } = await renderApp('/edit/my-1', { storage })
    expect(await screen.findByRole('status')).toHaveTextContent(/^Melody · /)
    await user.keyboard('{Shift>}{Control>}{ArrowRight}{ArrowRight}{/Control}{/Shift}')
    const dynamics = await tapIn(user, 'Dynamics', 'Crescendo')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'C4/1[cresc] D4/1 E4/1 F4/1 | G4/2 A4/2[/hairpin]' }],
      }),
    )
    const saved = piecesStore.getState().songs.find((each) => each.id === 'my-1')
    if (!saved) throw new Error('the song')
    const mei = scoreToMei(notate(arrangeDraft(readDraft(saved))))
    expect(mei).toMatch(/<hairpin [^>]*form="cres"/)
    expect(within(dynamics).getByRole('button', { name: 'Crescendo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(within(dynamics).getByRole('button', { name: 'Crescendo' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'C4/1 D4/1 E4/1 F4/1 | G4/2 A4/2' }],
      }),
    )
  })

  it('has Measures’ bars, breaks and sections, then rests and repeats; no bar length, a bar’s length is its time signature (R31-E)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong() })
    const bars = await openCategory(user, 'Bars')
    for (const name of [
      'Add bar before',
      'Add bar after',
      'Delete bars',
      'System break',
      'New section',
      'Page break',
    ])
      expect(within(bars).getByRole('button', { name })).toBeInTheDocument()
    expect(within(bars).getByRole('button', { name: 'Multi-bar rest' })).toBeInTheDocument()
    expect(within(bars).queryByRole('group', { name: /^Bar length/ })).not.toBeInTheDocument()
    expect(within(bars).queryByRole('button', { name: 'Start repeat' })).not.toBeInTheDocument()
  })

  it('writes common time from its tile, and a pickup from Customize by ✓ as one step (R32-C, Flat’s)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const time = await tapPrinted(user, 'Time signature, bar 1', 'Time signature')
    expect(within(time).queryByRole('spinbutton')).not.toBeInTheDocument()
    expect(within(time).queryByRole('switch')).not.toBeInTheDocument()
    await user.click(within(time).getByRole('button', { name: 'Common time, C' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ meter: '4/4', timeSymbol: true }),
    )
    await user.click(within(time).getByRole('button', { name: 'Customize' }))
    const custom = await screen.findByRole('dialog', { name: 'Customize time signature' })
    const pickup = within(custom).getByRole('spinbutton', { name: 'Pickup beats' })
    expect(pickup).toHaveAttribute('aria-valuenow', '0')
    pickup.focus()
    await user.keyboard('{ArrowUp}')
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['G G G G'] }] })
    await user.click(within(custom).getByRole('button', { name: 'Apply' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['G@1 G G G'] }],
      }),
    )
    await user.click(screen.getByRole('button', { name: /^Undo/ }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['G G G G'] }],
      }),
    )
    await user.click(within(time).getByRole('button', { name: 'Customize' }))
    const again = await screen.findByRole('dialog', { name: 'Customize time signature' })
    within(again).getByRole('spinbutton', { name: 'Beats' }).focus()
    await user.keyboard('{ArrowDown}')
    await user.click(within(again).getByRole('button', { name: 'Cancel' }))
    expect(songOf(piecesStore.getState())).toMatchObject({ meter: '4/4' })
  })

  it('changes a staff’s clef from its bar on, from its clef printed there (ADR 0114)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: SILENT_HANDS }),
    })
    const clef = await tapPrinted(user, 'Clef, Lower staff, bar 1', 'Clef')
    expect(within(clef).getByRole('button', { name: 'Bass clef' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const families = ['G clefs', 'C clefs', 'F clefs'].map(
      (name) => within(within(clef).getByRole('group', { name })).getAllByRole('button').length,
    )
    expect(families).toEqual([5, 5, 7])
    await user.click(within(clef).getByRole('button', { name: 'Treble clef' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { lh: 'clef:treble r/4 | r/4 | r/4 | r/4' },
      }),
    )
    await user.click(within(clef).getByRole('button', { name: 'Tenor clef' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { lh: 'clef:tenor r/4 | r/4 | r/4 | r/4' },
      }),
    )
  })

  it('writes a song in cut time from its ¢ tile at once (R32-C, Flat’s)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const time = await tapPrinted(user, 'Time signature, bar 1', 'Time signature')
    await user.click(within(time).getByRole('button', { name: 'Cut time, ¢' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        meter: '2/2',
        timeSymbol: true,
        sections: [{ lines: ['G G G G'] }],
      }),
    )
  })

  it('names a section as a song’s part, nothing a songbook calls its own', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong() })
    await user.click(await screen.findByRole('button', { name: /Verse/ }))
    const menu = await screen.findByRole('menu', { name: 'Section' })
    expect(
      within(menu)
        .getAllByRole('menuitemcheckbox')
        .map((item) => item.textContent),
    ).toEqual(['Intro', 'Verse', 'Chorus', 'Bridge', 'Interlude', 'Ending'])
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Verse' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('prints a section’s name in the labels’ row as the Player does, its menu opened there (ADR 0097)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({
        sections: [
          { kind: 'verse', lines: ['G G G G'] },
          { kind: 'chorus', lines: ['C C C C'] },
        ],
      }),
    })
    const chorus = await screen.findByRole('button', { name: 'Chorus' })
    expect(chorus.closest('[data-slot="bar-label"]')).toHaveTextContent(/^5 Chorus$/)
    expect(screen.queryByRole('heading', { name: /Chorus/ })).not.toBeInTheDocument()
    await user.click(chorus)
    const menu = await screen.findByRole('menu', { name: 'Section' })
    await user.click(within(menu).getByRole('menuitem', { name: 'Merge with previous section' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ kind: 'verse', lines: ['G G G G', 'C C C C'] }],
      }),
    )
  })

  it('opens on what another tab saved, so its next change keeps it', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    act(() =>
      piecesStore.setState({
        songs: piecesStore
          .getState()
          .songs.map((song) => ({ ...song, sections: [{ kind: 'verse', lines: ['G G G D'] }] })),
      }),
    )
    await writeChord(user, 1, 'Am')
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['Am G G D'] }] })
  })

  it('types a chord symbol over the staff from Cmd+K: Enter or → a beat on, ← back, Escape out (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: SILENT_HANDS }),
    })
    const status = () => screen.getByRole('status')
    await waitFor(() => expect(status()).toHaveTextContent(/^Upper staff · Bar 1/))
    await user.keyboard('{Control>}k{/Control}')
    const field = await screen.findByRole('textbox', { name: 'Chord symbol' })
    await waitFor(() => expect(field).toHaveFocus())
    expect(field).toHaveValue('G')
    expect(status()).toHaveTextContent('Chord symbol · Bar 1, beat 1 · G')
    await user.keyboard('Am7{Enter}')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['Am7 G G G'] }],
      }),
    )
    expect(status()).toHaveTextContent('Chord symbol · Bar 1, beat 2 · Am7')
    expect(field).toHaveValue('')
    await user.keyboard('D{ArrowRight}')
    expect(await screen.findByRole('button', { name: 'Bar 1: Am7 D' })).toBeInTheDocument()
    expect(status()).toHaveTextContent('Bar 1, beat 3')
    await user.keyboard('{ArrowLeft}')
    expect(status()).toHaveTextContent('Bar 1, beat 2')
    expect(field).toHaveValue('D')
    await user.keyboard('Hm{Enter}')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(status()).toHaveTextContent('Bar 1, beat 2')
    await user.clear(field)
    expect(field).toHaveAttribute('aria-invalid', 'false')
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('button', { name: 'Bar 1: Am7' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox', { name: 'Chord symbol' })).not.toBeInTheDocument()
    expect(status()).toHaveTextContent(/^Upper staff · Bar 1, beat 3/)
  })

  it('opens the chord-symbol field from a tap over the staff, the key’s chords suggested as one types (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const field = await chordFieldAt(user, 2)
    expect(field).toHaveValue('G')
    const suggested = screen.getByRole('listbox', { name: 'Suggested chords' })
    const offered = () =>
      within(suggested)
        .getAllByRole('option')
        .map((each) => each.firstElementChild?.textContent)
    expect(offered()).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em'])
    await user.keyboard('b')
    expect(offered()).toEqual(['Bm', 'Bm7'])
    expect(within(suggested).getByRole('option', { name: /^Bm7/ })).toHaveTextContent('B D F# A')
    await user.click(within(suggested).getByRole('option', { name: /^Bm7/ }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: ['G Bm7 G G'] }],
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Chord symbol · Bar 2, beat 2')
    expect(screen.getByRole('textbox', { name: 'Chord symbol' })).toHaveFocus()
  })

  it('types a chord into a bar of no chord, at its start, as a new song’s bars are (ADR 0114)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong(chartStart({ tonic: note('G'), minor: false }, '4/4')),
    })
    const field = await chordFieldAt(user, 1)
    expect(screen.getByRole('status')).toHaveTextContent('Bar 1, beat 1 · no chord')
    expect(field).toHaveValue('')
    await user.type(field, 'Em{Enter}')
    expect(await screen.findByRole('button', { name: 'Bar 1: Em' })).toBeInTheDocument()
    expect(songOf(piecesStore.getState())).toMatchObject({
      sections: [{ lines: ['Em _ _ _ _ _ _ _'] }],
    })
  })

  it('opens the chord-symbol field from Text’s key, where it prints, or by its shortcut, as Flat’s (ADR 0114)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const text = await openCategory(user, 'Text')
    expect(within(text).getByRole('button', { name: 'Lyrics' })).toBeInTheDocument()
    const key = within(text).getByRole('button', { name: 'Chord symbol' })
    await user.click(key)
    expect(await screen.findByRole('textbox', { name: 'Chord symbol' })).toHaveFocus()
    await user.keyboard('{Escape}')
    await user.keyboard('{Control>}k{/Control}')
    expect(await screen.findByRole('textbox', { name: 'Chord symbol' })).toHaveFocus()
    await user.keyboard('{Escape}')
    act(() => setScoreView(settingsStore, { chordNames: false }))
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.queryByRole('textbox', { name: 'Chord symbol' })).not.toBeInTheDocument()
  })

  it('builds a chord symbol in the chord wizard beside its field, as Flat’s: a root, a chord, a bass', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    await user.keyboard('{Control>}k{/Control}')
    const field = await screen.findByRole('textbox', { name: 'Chord symbol' })
    await user.click(screen.getByRole('button', { name: 'Build a chord…' }))
    expect(screen.getByRole('tablist', { name: 'Chord wizard' })).toBeInTheDocument()
    await user.click(
      within(screen.getByRole('group', { name: 'Root' })).getByRole('button', { name: 'A' }),
    )
    await user.click(
      within(screen.getByRole('group', { name: 'Chord type' })).getByRole('button', {
        name: 'Sevenths',
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Minor 7th' }))
    await user.click(
      within(screen.getByRole('group', { name: 'Bass' })).getByRole('button', { name: '/C' }),
    )
    expect(field).toHaveValue('Am7/C')
    expect(field).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Add' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        sections: [{ lines: [expect.stringMatching(/^Am7\/C /)] }],
      }),
    )
  })

  it('names a chord played on a MIDI keyboard', async () => {
    const user = userEvent.setup()
    const { midi: keyboard } = await renderApp('/edit/my-1', { storage: withSong() })
    await toChordRow(user)
    expect(screen.getByRole('status')).toHaveTextContent(/^Chord symbols · Bar 1/)
    act(() => {
      for (const key of [53, 57, 60]) keyboard.press(midi(key))
    })
    expect(await screen.findByRole('button', { name: 'Bar 1: F' })).toBeInTheDocument()
  })

  it('says a change the song cannot be saved with, keeping the music last saved, until one saves', async () => {
    const user = userEvent.setup()
    const silent = 'r/4 | r/4 | r/4 | r/4 | r/4 | r/4 | r/4'
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({
        sections: [{ kind: 'verse', lines: ['G G G G G G G'] }],
        staves: [{ notes: 'C4/4 | C4/4 | C4/4 | C4/4 | C4/4 | C4/4 | C4/4' }],
        hands: { rh: silent, lh: silent },
      }),
    })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    const row = screen.getByRole('group', { name: 'Note input' })
    const tie = () => user.click(within(row).getByRole('button', { name: 'Tie' }))
    for (const _ of [1, 2, 3, 4, 5]) await tie()
    await waitFor(() =>
      expect(piecesStore.getState().songs[0]?.staves?.[0]?.notes).not.toMatch(/^C4\/4 /),
    )
    const saved = songOf(piecesStore.getState())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await tie()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This change couldn’t be saved. The score has been restored to its last saved version.',
    )
    expect(songOf(piecesStore.getState())).toEqual(saved)
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    await tie()
    await user.click(await screen.findByRole('button', { name: 'Close the notice' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('writes nothing from a MIDI keyboard behind an open menu', async () => {
    const user = userEvent.setup()
    const { midi: keyboard, piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    const before = songOf(piecesStore.getState())
    await openMenu(user)
    act(() => keyboard.press(midi(60)))
    expect(songOf(piecesStore.getState())).toEqual(before)
  })

  it('writes a staff’s notes from the computer keyboard, a value at a time', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    await user.keyboard('asd2f')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'C4/1 D4/1 E4/1 F4/2' }],
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Bar 2, beat 2')
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('status')).toHaveTextContent('Bar 1, beat 4 · F4 half')
  })

  it('cycles the editing modes with I, the caret line naming the mode; Insert pushes the later notes right (ADR 0114)', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    await user.keyboard('asd')
    const three = {
      staves: [{ notes: expect.stringMatching(/^C4\/1 D4\/1 E4\/1( r\/1)?$/) as string }],
    }
    await waitFor(() => expect(songOf(piecesStore.getState())).toMatchObject(three))
    await user.keyboard('{Home}{ArrowRight}i')
    expect(screen.getByRole('status')).toHaveTextContent(
      /^Melody · Bar 1, beat 2 · D4 quarter · Insert mode$/,
    )
    await user.keyboard('g')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'C4/1 G4/1 D4/1 E4/1' }],
      }),
    )
    const notes = await openCategory(user, 'Note')
    expect(within(notes).getByRole('button', { name: 'Insert' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    act(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    })
    await user.keyboard('{ArrowLeft}{Backspace}')
    await waitFor(() => expect(songOf(piecesStore.getState())).toMatchObject(three))
    await user.click(within(notes).getByRole('button', { name: 'Chord' }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/· Chord mode$/))
    act(() => (document.activeElement as HTMLElement | null)?.blur())
    await user.keyboard('i')
    expect(screen.getByRole('status')).toHaveTextContent(/· Re-input pitches mode$/)
    await user.keyboard('i')
    expect(screen.getByRole('status')).not.toHaveTextContent('mode')
  })

  it('opens with its keys folded on a phone on its side', async () => {
    const user = userEvent.setup()
    sizedAs(LANDSCAPE_PHONE)
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await user.click(await screen.findByRole('button', { name: 'Piano keys' }))
    const pianos = within(await screen.findByRole('dialog', { name: /^Piano keys/ })).getByRole(
      'radiogroup',
      { name: 'Piano' },
    )
    expect(within(pianos).getByRole('radio', { name: 'Off' })).toBeChecked()
    await user.click(within(pianos).getByRole('radio', { name: '3D' }))
    expect(settingsStore.getState().keyboard.foldedLandscape).toBe(false)
    expect(settingsStore.getState().keyboard.folded).toBe(false)
    expect(screen.getByRole('group', { name: 'Keyboard' })).toBeInTheDocument()
  })

  it('offers no side for its palette beside the sheet, nor a switch for it, in the View (ADR 0114)', async () => {
    const user = userEvent.setup()
    sizedAs(LANDSCAPE_PHONE)
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const view = await openView(user)
    expect(within(view).queryByRole('radio', { name: 'Left' })).not.toBeInTheDocument()
    expect(within(view).queryByRole('switch', { name: 'Every tool' })).not.toBeInTheDocument()
    expect(within(view).getAllByRole('switch').length).toBeGreaterThan(0)
    expect(within(view).queryByRole('switch', { name: /keys/i })).not.toBeInTheDocument()
    expect(settingsStore.getState()).not.toHaveProperty('paletteSide')
  })

  it.each([
    ['a phone held upright', 'none'],
    ['a phone on its side', LANDSCAPE_PHONE],
  ])(
    'keeps the Player’s bar on %s, no tools row or transport: the caret’s place for a screen reader alone, the title on the sheet (ADR 0114, 0115, R31-E)',
    async (_size, query) => {
      sizedAs(query)
      await renderApp('/edit/my-1', { storage: withSong() })
      await screen.findByRole('status')
      expect(screen.queryByRole('toolbar', { name: 'Score tools' })).not.toBeInTheDocument()
      expect(
        screen.queryByRole('toolbar', { name: 'Playback and recording' }),
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /^Next note goes in/ })).not.toBeInTheDocument()
      const sheet = screen.getByRole('region', { name: 'Score' })
      expect(within(sheet).getByRole('heading', { level: 1, name: 'Morning' })).not.toHaveClass(
        'sr-only',
      )
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      const caret = screen.getByRole('status')
      expect(caret).toHaveClass('sr-only')
      expect(caret).toHaveAttribute('aria-live', 'polite')
      expect(caret).toHaveTextContent(/^Upper staff · Bar 1/)
    },
  )

  it.each([
    [
      'a phone held upright',
      'none',
      ['Back', 'View', 'Go to start', 'Play', 'Loop', 'Playback options', 'Piano keys', 'Menu'],
    ],
    [
      'a phone on its side',
      LANDSCAPE_PHONE,
      ['Back', 'View', 'Go to start', 'Play', 'Loop', 'Playback options', 'Piano keys', 'Menu'],
    ],
    [
      'a laptop',
      '(min-width: 64rem)',
      [
        'Close',
        'Go to start',
        'Play',
        'Playback options',
        'Metronome: count-in',
        'Loop',
        'MIDI keyboard',
        'Piano keys',
      ],
    ],
  ])(
    'shows each control of its band as its icon on %s, named by its label and a tooltip (ADR 0114, 0115, R74)',
    async (_size, query, icons) => {
      sizedAs(query)
      await renderApp('/edit/my-1', { storage: withSong() })
      await screen.findByRole('status')
      const controls = within(bandOf())
        .getAllByRole('button')
        .filter((control) => shownText(control) === '')
      expect(controls.map((control) => control.getAttribute('aria-label'))).toEqual(icons)
      for (const control of controls) {
        const name = control.getAttribute('aria-label') ?? ''
        expect(control.getAttribute('title'), name).toMatch(new RegExp(`^${name}`))
      }
    },
  )

  it('offers Record in the MIDI keyboard page only while a keyboard is heard, the how-to with none (R74)', async () => {
    const user = userEvent.setup()
    const { midi: keyboard } = await renderApp('/edit/my-1', { storage: withSong() })
    const gear = await openMenu(user)
    expect(within(gear).getByRole('button', { name: /^Recordings/ })).toHaveAccessibleName(
      'Recordings, 0',
    )
    await user.click(within(gear).getByRole('button', { name: /^MIDI keyboard/ }))
    const page = await screen.findByRole('dialog')
    expect(
      within(page).getByText(
        'Plug in a keyboard by USB or pair it by Bluetooth, then press a key.',
      ),
    ).toBeInTheDocument()
    expect(within(page).queryByRole('button', { name: 'Record' })).not.toBeInTheDocument()
    act(() => keyboard.setStatus({ state: 'connected', devices: ['Keyboard'] }))
    expect(await within(page).findByRole('button', { name: 'Record' })).toBeInTheDocument()
  })

  it('transposes the song from the band’s Transpose a semitone at a step, the key and chords with it, back to its key and Undo taking a step back (ADR 0115, R74)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const sheet = await openMenu(user, /^Transpose/)
    expect(sheet).toHaveTextContent('G major')
    await user.click(within(sheet).getByRole('button', { name: 'Up a semitone' }))
    await user.click(within(sheet).getByRole('button', { name: 'Up a semitone' }))
    expect(sheet).toHaveTextContent('+2')
    expect(sheet).toHaveTextContent('A major')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        key: 'A',
        sections: [{ lines: ['A A A A'] }],
      }),
    )
    await user.click(within(sheet).getByRole('button', { name: 'Back to G major' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        key: 'G',
        sections: [{ lines: ['G G G G'] }],
      }),
    )
    expect(within(sheet).queryByRole('button', { name: /^Back to/ })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(sheet).not.toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(songOf(piecesStore.getState())).toMatchObject({ key: 'A' }))
  })

  it('plays what was written from the band’s Play, Pause while it sounds (R31-E, R74)', async () => {
    const user = userEvent.setup()
    const { audio } = await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    await user.click(within(transport()).getByRole('button', { name: 'Play' }))
    expect(await within(transport()).findByRole('button', { name: 'Pause' })).toBeInTheDocument()
    expect(audio.played.length).toBeGreaterThan(0)
    await user.click(within(transport()).getByRole('button', { name: 'Pause' }))
    expect(await within(transport()).findByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it('copies a bar and pastes it after the caret’s from the toolbar, and adds a bar from the palette’s Bar', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await writeChord(user, 1, 'Em')
    await toChordRow(user)
    const row = await screen.findByRole('toolbar', { name: 'Edit' })
    expect(within(row).getByRole('button', { name: 'Paste' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await user.click(within(row).getByRole('button', { name: 'Copy' }))
    await user.click(within(row).getByRole('button', { name: 'Paste' }))
    expect(songOf(piecesStore.getState())).toMatchObject({
      sections: [{ lines: ['Em Em G G G'] }],
    })
    expect(within(row).queryByRole('button', { name: /bar/i })).not.toBeInTheDocument()
    await tapIn(user, 'Bars', 'Add bar after')
    expect(songOf(piecesStore.getState())).toMatchObject({
      sections: [{ lines: ['Em Em _ G G G'] }],
    })
  })

  it('copies the notes chosen on a staff and pastes them at the caret, the bars’ clip staying the chord row’s (ADR 0114)', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/1 A4/1 G4/1 F#4/1' }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    expect(await screen.findByRole('status')).toHaveTextContent('B4 quarter')
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    const row = await screen.findByRole('toolbar', { name: 'Edit' })
    await user.keyboard('{Meta>}c{/Meta}')
    await user.keyboard('{Escape}{Control>}{ArrowRight}{/Control}')
    await user.click(within(row).getByRole('button', { name: 'Paste' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/1 A4/1 G4/1 F#4/1 | B4/1 A4/1' }],
      }),
    )
    await toChordRow(user)
    expect(within(row).getByRole('button', { name: 'Paste' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}{Home}')
    await user.click(within(row).getByRole('button', { name: 'Cut' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'r/1 A4/1 G4/1 F#4/1 | B4/1 A4/1' }],
      }),
    )
  })

  it('makes the note chosen an eighth from the quick row, and the next one too', async () => {
    const user = userEvent.setup({ delay: 120 })
    const storage = createMemoryStorage()
    const song = { ...SONG, staves: [{ notes: 'B4/1 A4/1 G4/1 F#4/1' }] }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { piecesStore } = await renderApp('/edit/my-1', { storage })
    expect(await screen.findByRole('status')).toHaveTextContent('B4 quarter')
    const values = screen.getByRole('group', { name: 'Note value' })
    expect(within(values).getByRole('button', { name: 'Quarter note' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(within(values).getByRole('button', { name: 'Eighth note' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/.5 r/.5 A4/1 G4/1 F#4/1' }],
      }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('B4 eighth')
    expect(within(values).getByRole('button', { name: 'Eighth note' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('puts a staccato on every note of a range, and asks for a note with none chosen (R32-B)', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = { ...SONG, staves: [{ notes: 'B4/1 A4/1 G4/1 F#4/1' }] }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { piecesStore } = await renderApp('/edit/my-1', { storage })
    await screen.findByRole('status')
    await user.keyboard('{Shift>}{ArrowRight}{ArrowRight}{/Shift}')
    const marks = await tapIn(user, 'Articulations', 'Staccato')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/1[stacc] A4/1[stacc] G4/1[stacc] F#4/1' }],
      }),
    )
    expect(within(marks).getByRole('button', { name: 'Staccato' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.keyboard('{Meta>}{ArrowRight}{/Meta}')
    await user.keyboard('{End}')
    const waiting = await screen.findByRole('region', { name: 'Articulations' })
    const staccato = within(waiting).getByRole('button', { name: 'Staccato' })
    await waitFor(() => expect(staccato).toHaveAttribute('aria-disabled', 'true'))
    await user.unhover(staccato)
    await user.hover(staccato)
    expect(await screen.findByText('Staccato: Select one or more notes first.')).toBeInTheDocument()
  })

  it('keeps every tool in one palette, a single staff’s clef too, the fingers the piano’s alone (ADR 0097)', async () => {
    const user = userEvent.setup()
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    const palette = await screen.findByRole('region', { name: 'Editor panel' })
    const row = within(palette).getByRole('group', { name: 'Note input' })
    for (const name of ['Quarter note', 'Dotted', 'Rest'])
      expect(within(row).getByRole('button', { name })).toBeInTheDocument()
    for (const name of ['Tie', 'Sharp', 'Flat', 'Natural'])
      expect(within(row).getByRole('button', { name })).toHaveAttribute('aria-disabled', 'true')
    const notes = await openCategory(user, 'Note')
    for (const name of ['32nd note', 'Double dotted', 'Tuplets', 'Grace note'])
      expect(within(notes).getByRole('button', { name })).toBeInTheDocument()
    expect(
      within(notes).queryByRole('button', { name: 'Enharmonic spelling' }),
    ).not.toBeInTheDocument()
    expect(namesIn(notes).slice(1, 5)).toEqual(['Replace', 'Insert', 'Chord', 'Re-input pitches'])
    expect(within(notes).getByRole('button', { name: 'Replace' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(within(notes).getByRole('button', { name: 'Tuplets' }))
    const tuplets = await screen.findByRole('dialog', { name: 'Tuplets' })
    expect(within(tuplets).getAllByRole('button')).toHaveLength(8)
    expect(within(tuplets).getByRole('button', { name: 'Triplet' })).toBeEnabled()
    await user.keyboard('{Escape}')
    const pitch = await openCategory(user, 'Accidentals and pitch')
    expect(within(row).getByRole('button', { name: 'Enharmonic spelling' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    expect(
      within(pitch).queryByRole('button', { name: 'Enharmonic spelling' }),
    ).not.toBeInTheDocument()
    const up = within(pitch).getByRole('button', { name: 'Semitone up' })
    expect(up).toHaveAttribute('aria-disabled', 'true')
    await user.hover(up)
    expect(
      await screen.findByText('Semitone up: Select one or more notes first.'),
    ).toBeInTheDocument()
    expect(within(palette).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('toolbar', { name: 'Edit' })).getAllByRole('button', {
        name: 'Delete',
      }),
    ).toHaveLength(1)
    const kinds = screen.getByRole('tablist', { name: 'Palette categories' })
    expect(within(kinds).getByRole('tab', { name: 'Clef' })).toBeInTheDocument()
    act(() => setPracticeToggle(settingsStore, 'fingerNumbers', true))
    const bar = await tapIn(user, 'Bars', 'Add bar after')
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['G _ G G G'] }] })
    await user.click(within(bar).getByRole('button', { name: 'Add bar before' }))
    expect(songOf(piecesStore.getState())).toMatchObject({
      sections: [{ lines: ['G _ _ G G G'] }],
    })
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{ArrowDown}{/Alt}{/Control}')
    expect(within(kinds).getByRole('tab', { name: 'Clef' })).toBeInTheDocument()
    await user.keyboard('{Control>}{Alt>}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{/Alt}{/Control}')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Chord symbols · /))
    expect(tabsIn(kinds)).toEqual([
      'Note',
      'Accidentals and pitch',
      'Articulations',
      'Clef',
      'Key signature',
      'Time signature',
      'Tempo',
      'Dynamics',
      'Ornaments',
      'Barlines and repeats',
      'Bars',
      'Holds and pauses',
      'Playing techniques',
      'Lines',
      'Comments',
      'Text',
    ])
    const clefs = await openCategory(user, 'Clef')
    const bass = within(clefs).getByRole('button', { name: 'Bass clef' })
    expect(bass).toHaveAttribute('aria-disabled', 'true')
    expect(bass).toHaveAttribute('title', 'Bass clef: Choose a note on a staff.')
  })

  it('types fingers over the note from Shift+F, a chord’s bottom up, Enter going on (ADR 0096)', async () => {
    const user = userEvent.setup()
    sizedAs('(min-width: 48rem)')
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({
        hands: { rh: 'C4+E4+G4/4 | G4/4 | r/4 | r/4', lh: 'r/4 | C3/4 | r/4 | r/4' },
      }),
    })
    const status = () => screen.getByRole('status')
    const hands = () => songOf(piecesStore.getState())
    await waitFor(() => expect(status()).toHaveTextContent(/^Upper staff · Bar 1/))
    await user.keyboard('{Shift>}F{/Shift}')
    expect(screen.queryByRole('textbox', { name: 'Fingering' })).not.toBeInTheDocument()
    act(() => setPracticeToggle(settingsStore, 'fingerNumbers', true))
    await user.keyboard('{Shift>}F{/Shift}')
    const field = await screen.findByRole('textbox', { name: 'Fingering' })
    await waitFor(() => expect(field).toHaveFocus())
    expect(field.closest('[data-side]')).toHaveAttribute('data-side', 'top')
    expect(field).toHaveAttribute('inputmode', 'numeric')
    expect(status()).toHaveTextContent(/^Fingering · Upper staff · Bar 1/)
    await user.keyboard('1 3x 5{Enter}')
    await waitFor(() =>
      expect(hands()).toMatchObject({ hands: { rh: 'C4^1+E4^3+G4^5/4 | G4/4 | r/4 | r/4' } }),
    )
    await waitFor(() =>
      expect(
        [...document.querySelectorAll('[data-slot="score"] g.fing')].map((g) =>
          g.textContent?.trim(),
        ),
      ).toEqual(['1', '3', '5']),
    )
    expect(status()).toHaveTextContent(/^Fingering · Upper staff · Bar 2/)
    await user.keyboard('4{Enter}')
    await waitFor(() =>
      expect(hands()).toMatchObject({ hands: { rh: 'C4^1+E4^3+G4^5/4 | G4^4/4 | r/4 | r/4' } }),
    )
    await user.keyboard('{Home}{ArrowLeft}')
    expect(field).toHaveValue('1 3 5')
    await user.keyboard('1 2 3 4{Enter}')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(status()).toHaveTextContent(/Bar 1/)
    await user.clear(field)
    await user.keyboard('{Enter}{Escape}')
    await waitFor(() =>
      expect(hands()).toMatchObject({ hands: { rh: 'C4+E4+G4/4 | G4^4/4 | r/4 | r/4' } }),
    )
    expect(screen.queryByRole('textbox', { name: 'Fingering' })).not.toBeInTheDocument()
    expect(status()).toHaveTextContent(/^Upper staff · Bar 2/)
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}{Shift>}F{/Shift}')
    const under = await screen.findByRole('textbox', { name: 'Fingering' })
    expect(status()).toHaveTextContent(/^Fingering · Lower staff · Bar 2/)
    expect(under.closest('[data-side]')).toHaveAttribute('data-side', 'bottom')
  })

  it('types in a slim bar over a phone’s own keyboard, in the sheet’s place, as Flat’s phone does (ADR 0114)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong() })
    expect(await screen.findByRole('region', { name: 'Editor panel' })).toBeInTheDocument()
    await user.keyboard('{Control>}k{/Control}')
    const field = await screen.findByRole('textbox', { name: 'Chord symbol' })
    expect(field.closest('[data-side]')).toHaveAttribute('data-side', 'top')
    expect(screen.queryByRole('region', { name: 'Editor panel' })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(await screen.findByRole('region', { name: 'Editor panel' })).toBeInTheDocument()
  })

  it('opens the fingering field from the palette’s one key, over the one note of a chord chosen (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: { rh: 'C4+E4+G4/4 | G4/4 | r/4 | r/4', lh: EMPTY_TUNE } }),
    })
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff · Bar 1/),
    )
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}')
    const fingering = await openCategory(user, 'Articulations')
    expect(within(fingering).getByRole('button', { name: 'Fingering' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    act(() => setPracticeToggle(settingsStore, 'fingerNumbers', true))
    await user.click(within(fingering).getByRole('button', { name: 'Fingering' }))
    expect(await screen.findByRole('textbox', { name: 'Fingering' })).toHaveValue('')
    await user.keyboard('5{Escape}')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: 'C4+E4+G4^5/4 | G4/4 | r/4 | r/4' },
      }),
    )
  })

  it('toggles a sign on the note chosen from the note row: pressed while it carries it, off at a second tap (Flat’s)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: { rh: 'Eb4/4 | r/4 | r/4 | r/4', lh: EMPTY_TUNE } }),
    })
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff · Bar 1, beat 1 · E♭4/),
    )
    const notes = screen.getByRole('group', { name: 'Note input' })
    const flat = within(notes).getByRole('button', { name: 'Flat' })
    const natural = within(notes).getByRole('button', { name: 'Natural' })
    expect(flat).toHaveAttribute('aria-pressed', 'true')
    expect(natural).toHaveAttribute('aria-pressed', 'false')
    await user.click(flat)
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: 'E4/4 | r/4 | r/4 | r/4' },
      }),
    )
    expect(flat).toHaveAttribute('aria-pressed', 'false')
    expect(natural).toHaveAttribute('aria-pressed', 'true')
    await user.click(within(notes).getByRole('button', { name: 'Sharp' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: 'E#4/4 | r/4 | r/4 | r/4' },
      }),
    )
    expect(within(notes).getByRole('button', { name: 'Sharp' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('marks the note at the caret from the palette’s categories, saved with the tune', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    await user.keyboard('a')
    await user.keyboard('{ArrowLeft}')
    const marks = await tapIn(user, 'Articulations', 'Staccato')
    expect(within(marks).getByRole('button', { name: 'Staccato' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await tapIn(user, 'Accidentals and pitch', 'Ottava alta (8va)')
    await tapIn(user, 'Dynamics', 'Forte')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'C4/1[stacc,8va,f]' }],
      }),
    )
  })

  it('puts a grace note before the note at the caret and edits its pitch as a note’s, Flat’s two kinds', async () => {
    const user = userEvent.setup({ delay: 120 })
    const { piecesStore, settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: EMPTY_TUNE }] }),
    })
    act(() => setKeyboard(settingsStore, { typing: true }))
    await user.keyboard('a')
    await user.keyboard('{ArrowLeft}')
    await tapIn(user, 'Note', 'Grace note')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ staves: [{ notes: 'C4/1[app:D4]' }] }),
    )
    await user.keyboard('{ArrowUp}')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ staves: [{ notes: 'C4/1[app:E4]' }] }),
    )
    expect(screen.getByRole('status')).toHaveTextContent(/grace note E4/)
    await tapIn(user, 'Note', 'Acciaccatura')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ staves: [{ notes: 'C4/1[gr:E4]' }] }),
    )
    await user.keyboard('{Escape}{ArrowUp}')
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({ staves: [{ notes: 'D4/1[gr:E4]' }] }),
    )
  })

  it('shows the Text’s terms alone on their keys, each meaning its tooltip (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/4 | A4/4 | G4/4 | F#4/4' }] }),
    })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    const text = await openCategory(user, 'Text')
    const dolce = within(text).getByRole('button', { name: 'Dolce' })
    expect(within(dolce).getByText('dolce')).toBeVisible()
    expect(dolce).toHaveAccessibleDescription('Sweetly')
    expect(within(text).getByText('Sweetly')).not.toBeVisible()
    expect(within(text).getByRole('button', { name: 'Con brio' })).toHaveAccessibleDescription(
      'With spirit',
    )
    expect(within(text).queryByRole('button', { name: 'Ritardando' })).not.toBeInTheDocument()
    const tempo = await openCategory(user, 'Tempo')
    const rit = within(tempo).getByRole('button', { name: 'Ritardando' })
    expect(within(rit).getByText('rit.')).toBeVisible()
    expect(rit).toHaveAccessibleDescription('Gradually slower')
    expect(within(tempo).getByRole('button', { name: 'Ritenuto' })).toHaveAccessibleDescription(
      'Immediately slower',
    )
    expect(within(text).getByRole('button', { name: 'Mano destra' })).toHaveTextContent('m.d.')
    await user.click(within(text).getByRole('button', { name: 'Dolce' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        staves: [{ notes: 'B4/4[dolce] | A4/4 | G4/4 | F#4/4' }],
      }),
    )
  })

  it('shows a jump’s words alone on its key, what it asks its tooltip', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong() })
    const repeats = await openCategory(user, 'Barlines and repeats')
    const dcFine = within(repeats).getByRole('button', { name: 'D.C. al Fine' })
    expect(dcFine).toHaveAccessibleDescription('Return to the beginning and play to Fine')
    expect(within(repeats).getByText('Return to the beginning and play to Fine')).not.toBeVisible()
  })

  it('undoes and redoes by button and by Cmd+Z', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await writeChord(user, 1, 'C')
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['G G G G'] }] })
    await user.click(screen.getByRole('button', { name: 'Redo' }))
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['C G G G'] }] })
    await user.keyboard('{Meta>}z{/Meta}')
    expect(songOf(piecesStore.getState())).toMatchObject({ sections: [{ lines: ['G G G G'] }] })
  })

  it('plays the song from the caret’s bar, and Pause stops it', async () => {
    const user = userEvent.setup()
    const { audio, settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    act(() => setPlayback(settingsStore, { countdown: 'none' }))
    await user.click(await screen.findByRole('button', { name: 'Bar 3: G' }))
    await user.keyboard('{Escape}')
    await user.click(within(transport()).getByRole('button', { name: 'Play' }))
    const ends = (audio.played.at(-1)?.sounds ?? []).map((sound) =>
      sound.kind === 'note' ? sound.at + sound.duration : sound.at,
    )
    expect(Math.max(...ends)).toBeCloseTo(16 / 3, 0)
    await user.click(within(transport()).getByRole('button', { name: 'Pause' }))
    expect(within(transport()).getByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it.each(['page', 'panorama'] as const)(
    'draws the playhead as Play plays, moving with the music, the caret left where it was, still where Pause leaves it, %s (ADR 0096)',
    async (layout) => {
      const user = userEvent.setup()
      const { audio, settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
      act(() => setScoreView(settingsStore, { layout }))
      act(() => setPlayback(settingsStore, { countdown: 'none' }))
      await chordFieldAt(user, 3)
      await user.keyboard('{Escape}')
      const said = screen.getByRole('status').textContent
      expect(document.querySelector('[data-slot="chord-chosen"]')).toBeInTheDocument()
      expect(document.querySelector('[data-slot="playhead"]')).toBeNull()
      await user.click(within(transport()).getByRole('button', { name: 'Play' }))
      const playhead = await waitFor(() => {
        const line = document.querySelector<HTMLElement>('[data-slot="playhead"]')
        if (!line) throw new Error('the playhead')
        return line
      })
      const standing = Number.parseFloat(playhead.style.left)
      const started = audio.played.at(-1)?.at ?? 0
      act(() => audio.setNow(started + 1 / 3))
      await waitFor(() => expect(Number.parseFloat(playhead.style.left)).toBeGreaterThan(standing))
      expect(screen.getByRole('status').textContent).toBe(said)
      expect(document.querySelector('[data-slot="chord-chosen"]')).toBeInTheDocument()
      const moved = playhead.style.left
      await user.click(within(transport()).getByRole('button', { name: 'Pause' }))
      expect(document.querySelector<HTMLElement>('[data-slot="playhead"]')?.style.left).toBe(moved)
    },
  )

  it('plays a written left hand in the Player, in any key', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = { ...SONG, hands: { lh: 'C3/4 | - | - | -' } }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { audio } = await renderApp('/play/my-1?transpose=2', { storage })
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const keys = (audio.played.at(-1)?.sounds ?? []).flatMap((sound) =>
      sound.kind === 'note' ? [sound.midi] : [],
    )
    expect(keys).toContain(midi(50))
    expect(keys).not.toContain(midi(48))
  })

  it('opens a song with a tune in the Player with its staff sounding in its Audio (A35, R74)', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = { ...SONG, staves: [{ notes: 'B4/4 | D5/4 | G4/4 | G4/4' }] }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    await renderApp('/play/my-1', { storage })
    await user.click(await screen.findByRole('button', { name: 'Playback options' }))
    await user.click(await screen.findByRole('button', { name: /^Audio/ }))
    const melody = await screen.findByRole('group', { name: 'Melody' })
    expect(within(melody).getByRole('button', { name: 'Half mute Melody' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('closes to the song’s page', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/edit/my-1', { storage: withSong() })
    await user.click(await screen.findByRole('button', { name: 'Back' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/songs/my-1'))
  })

  it('opens at the bar its URL names, and its Practice turns to the Player at its caret’s bar (ADR 0115)', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/edit/my-1?bar=3', { storage: withSong() })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Bar 3, beat 1/))
    await waitFor(() => expect(router.state.location.search).not.toHaveProperty('bar'))
    await user.keyboard('{Control>}{ArrowRight}{/Control}')
    const menu = await openMenu(user)
    await user.click(within(menu).getByRole('tab', { name: 'Practice' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/play/my-1'))
  })

  it('saves a version of a catalog song, played in the Player, and gone once undone to the original', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const { piecesStore } = await renderApp('/edit/amazing', { storage })
    await writeChord(user, 1, 'Em')
    await waitFor(() =>
      expect(piecesStore.getState().versions.amazing?.sections[0]?.lines[0]).toBe('_@1 Em G7 C G'),
    )
    expect(screen.queryByText('Your version')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(piecesStore.getState().versions).toEqual({}))
    const original = pieceById('amazing')
    if (!original || isDegreePiece(original)) throw new Error('a song')
    expect(musicOf(original).sections[0]?.lines[0]).toBe('_@1 G G7 C G')
  })

  it('gives a catalog song a title of the learner’s own typed where it prints, saved as its version (R32-B)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/amazing', { locale: 'ru' })
    const sheet = await screen.findByRole('region', { name: 'Ноты' })
    const title = () => within(sheet).getByRole('textbox', { name: 'Название' })
    fireEvent.blur(title())
    expect(piecesStore.getState().versions).toEqual({})
    typeInPlace(title(), 'Благодать')
    fireEvent.blur(title())
    await waitFor(() =>
      expect(piecesStore.getState().versions.amazing).toMatchObject({ title: 'Благодать' }),
    )
    expect(within(sheet).getByRole('heading', { level: 1, name: 'Благодать' })).toBeInTheDocument()
    expect(screen.queryByText('Ваша версия')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Отменить' }))
    await waitFor(() => expect(piecesStore.getState().versions).toEqual({}))
    expect(
      within(sheet).getByRole('heading', { level: 1, name: 'О, благодать' }),
    ).toBeInTheDocument()
  })

  it('writes a listing’s chart, which then opens in the Player', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const { piecesStore } = await renderApp('/edit/bz4', { storage })
    await writeChord(user, 1, 'Fm')
    expect(piecesStore.getState().versions.bz4?.sections[0]?.lines[0]).toBe('Fm _ _ _ _ _ _ _')
  })

  it('keeps Back at its band’s lead, the edit acts in the row under it, Practice · Edit in ☰ (ADR 0114, 0115, R74)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong() })
    await screen.findByRole('status')
    const band = bandOf()
    expect(within(band).getAllByRole('button')[0]).toHaveAccessibleName('Back')
    expect(namesIn(screen.getByRole('toolbar', { name: 'Edit' }))).toEqual([
      'Delete',
      'Undo',
      'Redo',
      'Copy',
      'Cut',
      'Paste',
      'Lasso',
      'Select',
    ])
    const menu = await openMenu(user)
    expect(within(menu).getByRole('tab', { name: 'Edit' })).toHaveAttribute('aria-selected', 'true')
  })

  it('shows the score through the Player’s View, the Sheet chosen, its layout and what the page shows (ADR 0115, 0114, 0108, R74)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ name: 'Voice', notes: EMPTY_TUNE }] }),
    })
    const view = await openView(user)
    const views = within(view).getByRole('radiogroup', { name: 'Show the music as' })
    expect(within(views).getAllByRole('radio')[0]).toBeChecked()
    expect(within(view).getByRole('radiogroup', { name: 'Layout' })).toBeInTheDocument()
    const shown = within(view).getByRole('group', { name: /^On the page/ })
    const names = [
      'Chord symbols',
      'Chord positions',
      'Lyrics',
      'Finger numbers',
      'Note names',
      'Note colours',
      'Shape notes',
      'Voice colours',
      'Your annotations',
      'Notes out of range',
      'Transposing score',
    ]
    const rows = within(shown).getAllByRole('switch')
    expect(rows).toHaveLength(names.length)
    names.forEach((name, place) =>
      expect(within(shown).getByRole('switch', { name })).toBe(rows[place]),
    )
    await user.click(within(view).getByRole('switch', { name: 'Finger numbers' }))
    expect(settingsStore.getState().practice.fingerNumbers).toBe(true)
    expect(within(view).queryByRole('radiogroup', { name: /beside/ })).not.toBeInTheDocument()
    await user.click(within(view).getByRole('radio', { name: 'Panorama' }))
    expect(settingsStore.getState().scoreView.layout).toBe('panorama')
    await user.click(within(view).getByRole('radio', { name: 'Page' }))
    expect(settingsStore.getState().scoreView.layout).toBe('page')
    expect(settingsStore.getState()).not.toHaveProperty('editorLayout')
  })

  it('shows every staff, and the chord symbols as the View says, the caret kept in sight (ADR 0114, A35)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/4 | D5/4 | G4/4 | G4/4' }] }),
    })
    const staves = () =>
      new Set(
        [...document.querySelectorAll('[data-slot="score"] g.staff[data-staff]')].map((staff) =>
          staff.getAttribute('data-staff'),
        ),
      )
    const chordNames = () =>
      [...document.querySelectorAll('[data-slot="line-labels"]')].map((labels) =>
        /G/.test(labels.textContent),
      )
    await waitFor(() => expect(staves()).toEqual(new Set(['staff0', 'treble', 'bass'])), {
      timeout: 4000,
    })
    expect(chordNames()).toContain(true)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    const view = await openView(user)
    expect(within(view).queryByRole('switch', { name: 'Melody' })).toBeNull()
    await user.click(within(view).getByRole('switch', { name: 'Chord symbols' }))
    expect(settingsStore.getState().scoreView.chordNames).toBe(false)
    await waitFor(() => expect(chordNames()).not.toContain(true))
    await user.keyboard('{Escape}')
    await user.keyboard('{Control>}{Alt>}{ArrowUp}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/)
  })

  it('opens a song written in degrees as its chart in its key, its edits a version (ADR 0115)', async () => {
    await renderApp('/edit/romashki')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Daisy fields' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Page not found' })).not.toBeInTheDocument()
  })
})

describe('the score editor’s takes', () => {
  const BEAT = 60 / 90
  const DOWNBEAT = 0.1 + 4 * BEAT

  type App = Awaited<ReturnType<typeof renderApp>>

  const connect = (keyboard: App['midi']) =>
    act(() => keyboard.setStatus({ state: 'connected', devices: ['Keyboard'] }))

  async function startTake(user: ReturnType<typeof userEvent.setup>, keyboard: App['midi']) {
    connect(keyboard)
    await recordTake(user)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Count-in'))
  }

  async function takeAction(
    user: ReturnType<typeof userEvent.setup>,
    row: HTMLElement,
    name: string,
  ) {
    await user.click(within(row).getByRole('button', { name: 'Recording actions' }))
    const menu = await screen.findByRole('menu')
    await user.click(within(menu).getByRole('menuitem', { name }))
  }

  function playArpeggio(audio: App['audio'], keyboard: App['midi']) {
    const at = (beats: number) => act(() => audio.setNow(DOWNBEAT + beats * BEAT))
    at(0.03)
    act(() => {
      keyboard.press(midi(43), { velocity: 70 })
      keyboard.press(midi(67), { velocity: 90 })
    })
    at(0.99)
    act(() => {
      keyboard.release(midi(67))
      keyboard.press(midi(71))
    })
    at(1.99)
    act(() => {
      keyboard.release(midi(71))
      keyboard.press(midi(74))
    })
    at(3)
    act(() => {
      keyboard.release(midi(74))
      keyboard.release(midi(43))
    })
    at(3.2)
  }

  it('records at once from the dock’s Record, keeps the take, plays it, and writes it into both hands', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      piecesStore,
      takesStore,
    } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: SILENT_HANDS }),
    })
    await startTake(user, keyboard)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(
      audio.played
        .at(-1)
        ?.sounds.slice(0, 4)
        .map((sound) => sound.at),
    ).toEqual([0, BEAT, 2 * BEAT, 3 * BEAT])
    playArpeggio(audio, keyboard)
    expect(await screen.findByText('Bar 1 · 0:02')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Stop' }))
    expect(songOf(piecesStore.getState())).toEqual({ ...SONG, hands: SILENT_HANDS })
    expect(takesStore.getState().takes).toMatchObject([{ fromBar: 1 }])

    const review = await screen.findByRole('region', { name: 'Review your recording' })
    await user.click(within(review).getByRole('button', { name: 'Back' }))
    const sheet = await screen.findByRole('region', { name: 'Recordings' })
    const [take] = within(sheet).getAllByRole('listitem')
    if (!take) throw new Error('the take is listed')
    expect(take).toHaveTextContent('0:02 · 90 BPM')
    await user.click(within(take).getByRole('button', { name: 'Play' }))
    expect(
      audio.played.at(-1)?.sounds.flatMap((sound) => (sound.kind === 'note' ? [sound.midi] : [])),
    ).toEqual([43, 67, 71, 74])

    await takeAction(user, take, 'Review')
    const form = await screen.findByRole('region', { name: 'Review your recording' })
    expect(within(form).getByRole('combobox', { name: 'Into' })).toHaveTextContent('Both staves')
    expect(within(form).getByRole('radio', { name: '1/8' })).toBeChecked()
    await user.click(within(form).getByRole('button', { name: 'Save to score' }))
    await waitFor(() =>
      expect(songOf(piecesStore.getState())).toMatchObject({
        hands: { rh: 'G4/1 B4/1 D5/1 | r/4 | r/4 | r/4', lh: 'G2/3[ten] | r/4 | r/4 | r/4' },
      }),
    )
    const written = await screen.findByRole('dialog', { name: 'Written into bar 1' })
    await user.click(within(written).getByRole('button', { name: 'Undo' }))
    expect(songOf(piecesStore.getState())).toEqual({ ...SONG, hands: SILENT_HANDS })
  })

  it('records once a keyboard is connected, from the MIDI keyboard page’s Record', async () => {
    const user = userEvent.setup()
    const { audio, midi: keyboard } = await renderApp('/edit/my-1', { storage: withSong() })
    expect(audio.played).toEqual([])
    connect(keyboard)
    await recordTake(user)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Count-in'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('cannot record in a browser without MIDI, and says so on the MIDI keyboard page', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: withSong(), webMidi: false })
    const page = await openMenu(user, /^MIDI keyboard/)
    expect(within(page).getByText('This browser can’t connect a MIDI keyboard.')).toBeVisible()
    expect(within(page).queryByRole('button', { name: 'Record' })).not.toBeInTheDocument()
  })

  it('follows the metronome and the tune changed in Settings while it records', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      settingsStore,
    } = await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'B4/4 | D5/4 | G4/4 | G4/4' }] }),
    })
    await startTake(user, keyboard)
    act(() => audio.setNow(0.5))
    act(() =>
      settingsStore.setState((state) => ({ recorder: { ...state.recorder, click: false } })),
    )
    expect(audio.played.at(-1)?.sounds.map((sound) => sound.at)).toEqual([BEAT, 2 * BEAT, 3 * BEAT])
    act(() => settingsStore.setState((state) => ({ recorder: { ...state.recorder, tune: true } })))
    expect(audio.played.at(-1)?.at).toBeCloseTo(DOWNBEAT)
  })

  it('keeps nothing from a take stopped in its count-in, and says when nothing was played', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      takesStore,
    } = await renderApp('/edit/my-1', {
      storage: withSong(),
    })
    await startTake(user, keyboard)
    await user.click(await screen.findByRole('button', { name: 'Stop' }))
    expect(await screen.findByRole('group', { name: 'Note value' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()

    await startTake(user, keyboard)
    act(() => audio.setNow(audio.now() + 0.1 + 4 * BEAT + 0.5))
    await user.keyboard(' ')
    const sheet = await screen.findByRole('region', { name: 'Recordings' })
    expect(within(sheet).getByText('No notes were played.')).toBeInTheDocument()
    expect(within(sheet).getByText('No recordings yet')).toBeInTheDocument()
    act(() => keyboard.press(midi(60)))
    expect(takesStore.getState().takes).toEqual([])
  })

  it('downloads a take as a MIDI file named for the song, and deletes it at once with Undo', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      takesStore,
    } = await renderApp('/edit/my-1', {
      storage: withSong(),
    })
    await startTake(user, keyboard)
    playArpeggio(audio, keyboard)
    await user.click(screen.getByRole('button', { name: 'Stop' }))
    const review = await screen.findByRole('region', { name: 'Review your recording' })
    await user.click(within(review).getByRole('button', { name: 'Back' }))
    const sheet = await screen.findByRole('region', { name: 'Recordings' })

    const files: Blob[] = []
    vi.stubGlobal(
      'URL',
      class extends URL {
        static override createObjectURL = (file: Blob) => {
          files.push(file)
          return 'blob:take'
        }
        static override revokeObjectURL = () => {}
      },
    )
    const saved: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push(this.download)
    })
    const [row] = within(sheet).getAllByRole('listitem')
    if (!row) throw new Error('the take is listed')
    await takeAction(user, row, 'Download')
    expect(saved[0]).toMatch(/^Morning \d{4}-\d\d-\d\d \d\d\.\d\d\.mid$/)
    expect(files[0]?.type).toBe('audio/midi')

    await takeAction(user, row, 'Delete')
    expect(await within(sheet).findByText('No recordings yet')).toBeInTheDocument()
    expect(takesStore.getState().takes).toEqual([])
    const toasts = screen.getByRole('region', { name: 'Notifications' })
    expect(within(toasts).getByText('Recording deleted')).toBeInTheDocument()
    await user.click(within(toasts).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(takesStore.getState().takes).toHaveLength(1))
  })

  it('keeps a take when the editor is closed while it records', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      router,
      takesStore,
    } = await renderApp('/edit/my-1', {
      storage: withSong(),
    })
    await startTake(user, keyboard)
    act(() => audio.setNow(DOWNBEAT + 0.2))
    act(() => keyboard.press(midi(64)))
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/songs/my-1'))
    expect(takesStore.getState().takes.map((take) => take.pieceId)).toEqual(['my-1'])
  })

  it('holds the takes’ sheet in the URL, not while a take records, and opens it from ☰’s Recordings', async () => {
    const user = userEvent.setup()
    const {
      audio,
      midi: keyboard,
      router,
    } = await renderApp('/edit/my-1', {
      storage: withSong(),
    })
    const gear = await openMenu(user)
    expect(within(gear).getByRole('button', { name: /^Recordings/ })).toHaveAccessibleName(
      'Recordings, 0',
    )
    await user.keyboard('{Escape}')
    connect(keyboard)
    await recordTake(user)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Count-in'))
    expect(router.state.location.search).toEqual({})
    playArpeggio(audio, keyboard)
    await user.click(screen.getByRole('button', { name: 'Stop' }))

    const form = await screen.findByRole('region', { name: 'Review your recording' })
    expect(router.state.location.search).toEqual({ takes: true })
    await user.click(within(form).getByRole('button', { name: 'Save to score' }))
    await waitFor(() => expect(form).not.toBeInTheDocument())
    expect(router.state.location.search).toEqual({})
    expect(await screen.findByRole('dialog', { name: 'Written into bar 1' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const menu = await screen.findByRole('dialog', { name: 'Morning' })
    await user.click(within(menu).getByRole('button', { name: /^Recordings/ }))
    expect(await screen.findByRole('region', { name: 'Recordings' })).toBeInTheDocument()
    expect(router.state.location.search).toEqual({ takes: true })
  })

  it('records at once when the song was made to record, a MIDI keyboard connected', async () => {
    const user = userEvent.setup()
    const { router, midi: keyboard } = await renderApp('/songs')
    connect(keyboard)
    await user.click(await screen.findByRole('button', { name: 'New' }))
    await user.click(await screen.findByRole('button', { name: 'Record' }))
    const sheet = await screen.findByRole('dialog', { name: 'Record' })
    await user.click(within(sheet).getByRole('button', { name: 'Start recording' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/edit/my-1'))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Count-in'))
    expect(router.state.location.search).toEqual({})
  })

  it('says a MIDI keyboard is needed when the song was made to record with none connected', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/songs')
    await user.click(await screen.findByRole('button', { name: 'New' }))
    await user.click(await screen.findByRole('button', { name: 'Record' }))
    const sheet = await screen.findByRole('dialog', { name: 'Record' })
    await user.click(within(sheet).getByRole('button', { name: 'Start recording' }))
    expect(await screen.findByText('Recording requires a MIDI keyboard.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/edit/my-1')
    expect(router.state.location.search).toEqual({})
  })
})

describe('the words under the tune (ADR 0097)', () => {
  const sung = () =>
    withSong({
      staves: [{ notes: 'G4/4 | A4/4 | B4/4 | C5/4' }],
      hands: SILENT_HANDS,
    })

  it('types a verse syllable by syllable under the notes from Cmd+L, the caret line naming the verse (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: sung() })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    await user.keyboard('{Meta>}l{/Meta}')
    const field = await screen.findByRole('textbox', { name: 'Syllable' })
    await waitFor(() => expect(field).toHaveFocus())
    expect(screen.getByRole('status')).toHaveTextContent(/^Lyrics · Verse 1 · Bar 1/)
    const place = document.querySelector('[data-slot="field-anchor"]')
    expect(place?.closest('[data-slot="sheet-line"]')).not.toBeNull()
    await user.keyboard('A-')
    await waitFor(() => expect(piecesStore.getState().songs[0]?.lyrics).toEqual(['A-']))
    expect(screen.getByRole('status')).toHaveTextContent(/Bar 2/)
    const next = screen.getByRole('textbox', { name: 'Syllable' })
    await user.type(next, 'men ')
    await waitFor(() => expect(piecesStore.getState().songs[0]?.lyrics).toEqual(['A- men']))
    expect(screen.getByRole('status')).toHaveTextContent(/Bar 3/)
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lyrics · Verse 2/)
    await user.type(screen.getByRole('textbox', { name: 'Syllable' }), 'la{ArrowUp}')
    await waitFor(() =>
      expect(piecesStore.getState().songs[0]?.lyrics).toEqual(['A- men', '~ ~ la']),
    )
    expect(screen.getByRole('status')).toHaveTextContent(/^Lyrics · Verse 1/)
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('textbox', { name: 'Syllable' })).toHaveValue('men')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox', { name: 'Syllable' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 2/)
    await waitFor(() => expect(document.querySelectorAll('.syl').length).toBeGreaterThan(0))
  })

  it('opens the Lyrics field from the palette’s one key, under the tune’s next note from a rest (ADR 0096)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', {
      storage: withSong({ staves: [{ notes: 'r/4 | A4/4 | B4/4 | C5/4' }], hands: SILENT_HANDS }),
    })
    const text = await openCategory(user, 'Text')
    await user.click(within(text).getByRole('button', { name: 'Lyrics' }))
    expect(await screen.findByRole('textbox', { name: 'Syllable' })).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lyrics · Verse 1 · Bar 2, beat 1 · A4/)
  })

  it('greys the Lyrics key off the staff the lyrics are on (R32-B)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', { storage: sung() })
    await openCategory(user, 'Text')
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Melody · Bar 1/))
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{ArrowDown}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lower staff · Bar 1/)
    const text = await screen.findByRole('region', { name: 'Text' })
    expect(within(text).getByRole('button', { name: 'Lyrics' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('puts lyrics of a song with none yet on the upper staff: Text there alone has the key working (R32-B)', async () => {
    const user = userEvent.setup()
    await renderApp('/edit/my-1', {
      storage: withSong({ hands: { rh: 'G4/4 | A4/4 | B4/4 | C5/4', lh: EMPTY_TUNE } }),
    })
    await toChordRow(user)
    expect(screen.getByRole('status')).toHaveTextContent(/^Chord symbols · Bar 1/)
    const text = await openCategory(user, 'Text')
    const lyrics = () => within(text).getByRole('button', { name: 'Lyrics' })
    expect(lyrics()).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff · Bar 1/)
    expect(lyrics()).not.toHaveAttribute('aria-disabled')
    await user.keyboard('{Control>}{Alt>}{ArrowDown}{/Alt}{/Control}')
    expect(screen.getByRole('status')).toHaveTextContent(/^Lower staff · Bar 1/)
    expect(lyrics()).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps lyrics written on the upper staff there as a staff is added over the piano, saved with the song', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', {
      storage: withSong({ hands: { rh: 'G4/4 | A4/4 | B4/4 | C5/4', lh: EMPTY_TUNE } }),
    })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Upper staff/))
    const text = await openCategory(user, 'Text')
    await user.click(within(text).getByRole('button', { name: 'Lyrics' }))
    await screen.findByRole('textbox', { name: 'Syllable' })
    await user.keyboard('A-')
    await waitFor(() => expect(piecesStore.getState().songs[0]?.lyrics).toEqual(['A-']))
    await user.type(screen.getByRole('textbox', { name: 'Syllable' }), 'men{Escape}')
    await waitFor(() => expect(piecesStore.getState().songs[0]?.lyrics).toEqual(['A- men']))
    await user.click(await screen.findByRole('button', { name: 'Piano staves' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Add staff above the piano' }))
    await waitFor(() => expect(songOf(piecesStore.getState())).toHaveProperty('staves'))
    expect(songOf(piecesStore.getState())).toMatchObject({
      lyrics: ['A- men'],
      lyricsOn: 'rh',
    })
    expect(screen.getByRole('status')).toHaveTextContent(/^Melody/)
    const section = await screen.findByRole('region', { name: 'Text' })
    expect(within(section).getByRole('button', { name: 'Lyrics' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })
})
