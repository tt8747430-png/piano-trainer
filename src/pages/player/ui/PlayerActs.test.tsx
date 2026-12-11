import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { openBandPage, openMenu, openMenuPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { untranslated } from '@/app/testing/untranslated'
import { PIECES_STORAGE_KEY, PIECES_VERSION } from '@/entities/piece'
import { readSongLink } from '@/features/share-song'
import { createMemoryStorage } from '@/shared/lib'

const MORNING = {
  title: 'Morning',
  added: '2026-11-01T09:00:00.000Z',
  key: 'G',
  meter: '4/4',
  tempo: 90,
  pattern: 'r1',
  sections: [{ kind: 'verse', lines: ['G C D G'] }],
} as const

function withSong() {
  const storage = createMemoryStorage()
  storage.setItem(
    PIECES_STORAGE_KEY,
    JSON.stringify({
      state: { songs: [{ id: 'my-1', ...MORNING }], nextSong: 2 },
      version: PIECES_VERSION,
    }),
  )
  return storage
}

type User = ReturnType<typeof userEvent.setup>

const menuRows = (menu: HTMLElement) =>
  within(menu)
    .getAllByRole('button')
    .map((row) => row.textContent?.trim())

async function openGear(user: User, gear = 'Player settings') {
  await user.click(await screen.findByRole('button', { name: gear }))
  return screen.findByRole('dialog', { name: gear })
}

async function exportPage(user: User, row = /^Export$/) {
  return openMenuPage(user, row)
}

async function exportAs(user: User, row: string) {
  const page = await exportPage(user)
  await user.click(within(page).getByRole('button', { name: row }))
}

async function shareLink(user: User) {
  const menu = await openMenu(user)
  await user.click(within(menu).getByRole('button', { name: 'Share link' }))
}

function catchDownloads() {
  const files: Blob[] = []
  const names: string[] = []
  vi.stubGlobal(
    'URL',
    class extends URL {
      static override createObjectURL = (file: Blob) => {
        files.push(file)
        return 'blob:music'
      }
      static override revokeObjectURL = () => {}
    },
  )
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download)
  })
  return { files, names }
}

function firstTempo(bytes: Uint8Array): number {
  const at = bytes.findIndex((byte, i) => byte === 0xff && bytes[i + 1] === 0x51)
  const [a = 0, b = 0, c = 0] = bytes.slice(at + 3, at + 6)
  return Math.round(60_000_000 / ((a << 16) | (b << 8) | c))
}

describe('the acts on the music in ☰ (items 14, 25)', () => {
  it.each([
    ['a song', '/play/bz5'],
    ['a study', '/play/ex3'],
  ])('lists what %s has: Annotate, then Share link, Export and Print', async (_music, path) => {
    const user = userEvent.setup()
    await renderApp(path)
    const rows = menuRows(await openMenu(user))
    expect(rows.slice(rows.indexOf('Annotate'))).toEqual([
      'Annotate',
      'Share link',
      'Export',
      'Print',
    ])
  })

  it('leaves a run its music alone: no More in its gear (the run boards)', async () => {
    const user = userEvent.setup()
    await renderApp('/play/walk?root=D&kind=dorian')
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Setup' })).getByRole('button', {
        name: 'Close',
      }),
    )
    const sheet = await openGear(user)
    expect(within(sheet).queryByRole('button', { name: 'More' })).not.toBeInTheDocument()
  })

  it('shows the piano from the band’s Piano keys, and its MIDI keyboard from ☰', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/play/bz5')
    const keys = await openBandPage(user, 'Piano keys')
    await user.click(within(keys).getByRole('radio', { name: 'All notes' }))
    expect(settingsStore.getState().keyboard.namedKeys).toBe('all')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const midi = await openMenuPage(user, /^MIDI keyboard/)
    expect(within(midi).getByRole('combobox', { name: 'Keyboard' })).toBeInTheDocument()
  })

  it('exports a song the ways the Export page lists', async () => {
    const user = userEvent.setup()
    await renderApp('/play/romashki')
    const page = await exportPage(user)
    expect(
      within(page)
        .getAllByRole('button')
        .map((row) => row.textContent)
        .filter((row) => row !== ''),
    ).toEqual(['MusicXML', 'Compressed MusicXML (.mxl)', 'MuseScore (.mscz)', 'MIDI'])
  })

  it('shares an own song with its music, saying the link is copied where there is no share sheet', async () => {
    const user = userEvent.setup()
    await renderApp('/play/my-1', { storage: withSong() })
    await shareLink(user)
    expect(await screen.findByText('Link copied')).toBeInTheDocument()
    const link = new URL(await navigator.clipboard.readText())
    expect(link.pathname).toBe('/songs/shared')
    expect(await readSongLink(link.searchParams.get('song') ?? '')).toEqual({
      title: 'Morning',
      music: {
        key: 'G',
        meter: '4/4',
        tempo: 90,
        pattern: 'r1',
        sections: MORNING.sections,
      },
    })
  })

  it('shares a song of the app as a link to itself, in the key it is played and as simplified', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5?transpose=2&version=simple')
    await shareLink(user)
    expect(await screen.findByText('Link copied')).toBeInTheDocument()
    const link = new URL(await navigator.clipboard.readText())
    expect(link.origin).toBe(window.location.origin)
    expect(link.pathname).toBe('/play/bz5')
    expect(Object.fromEntries(link.searchParams)).toEqual({ transpose: '2', version: 'simple' })
  })

  it('hands the link to the device’s share sheet where it has one', async () => {
    const user = userEvent.setup()
    const share = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'share', { value: share, configurable: true })
    onTestFinished(() => void Reflect.deleteProperty(navigator, 'share'))
    await renderApp('/play/bz5')
    await shareLink(user)
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1))
    expect(share).toHaveBeenCalledWith({
      title: 'Still, my soul, be still',
      url: `${window.location.origin}/play/bz5?transpose=0&version=original`,
    })
    expect(screen.queryByText(/^Link copied/)).not.toBeInTheDocument()
  })

  it('exports the music as it plays to a MIDI file named for it and its tempo, the tempo chosen', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5?tempo=36')
    const saved = catchDownloads()
    await exportAs(user, 'MIDI')
    expect(saved.names).toEqual(['Still, my soul, be still (36 BPM).mid'])
    const [file] = saved.files
    if (!file) throw new Error('a file is saved')
    expect(file.type).toBe('audio/midi')
    const bytes = new Uint8Array(await file.arrayBuffer())
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('MThd')
    expect(firstTempo(bytes)).toBe(36)
  })

  it('exports the music as written to a MusicXML file named for it (ADR 0107)', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5?transpose=2')
    const saved = catchDownloads()
    await exportAs(user, 'MusicXML')
    expect(saved.names).toEqual(['Still, my soul, be still.musicxml'])
    const [file] = saved.files
    if (!file) throw new Error('a file is saved')
    expect(file.type).toBe('application/vnd.recordare.musicxml+xml')
    const text = await file.text()
    expect(text).toContain('<score-partwise version="4.0">')
    expect(text).toContain('<work-title>Still, my soul, be still</work-title>')
    expect(text).toContain('<fifths>1</fifths>')
  })

  it('exports the music as written to a MuseScore file named for it', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5')
    const saved = catchDownloads()
    await exportAs(user, 'MuseScore (.mscz)')
    expect(saved.names).toEqual(['Still, my soul, be still.mscz'])
    const [file] = saved.files
    if (!file) throw new Error('a file is saved')
    expect(file.type).toBe('application/x-musescore')
    const bytes = new Uint8Array(await file.arrayBuffer())
    expect(String.fromCharCode(...bytes.slice(0, 2))).toBe('PK')
    expect(new TextDecoder().decode(bytes)).toContain('<museScore version="4.20">')
  })

  it('names the file’s tracks as the screen names the parts, in the learner’s language', async () => {
    const user = userEvent.setup()
    await renderApp('/play/silent', { locale: 'ru' })
    const saved = catchDownloads()
    await user.click(await screen.findByRole('button', { name: 'Меню' }))
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Экспорт' }),
    )
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'MIDI' }),
    )
    const [file] = saved.files
    if (!file) throw new Error('a file is saved')
    const text = new TextDecoder().decode(await file.arrayBuffer())
    for (const name of ['Мелодия', 'Правая рука', 'Левая рука']) expect(text).toContain(name)
    expect(text).not.toContain('Right hand')
  })

  it('reads in Russian, its ☰ and its Export', async () => {
    const user = userEvent.setup()
    await renderApp('/play/my-1', { storage: withSong(), locale: 'ru' })
    await user.click(await screen.findByRole('button', { name: 'Меню' }))
    expect(untranslated(document.body)).toEqual([])
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Экспорт' }),
    )
    await screen.findByRole('dialog', { name: 'Экспорт' })
    expect(untranslated(document.body)).toEqual([])
  })
})
