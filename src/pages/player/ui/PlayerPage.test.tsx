import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { openBandPage, openMenu, openMenuPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { untranslated } from '@/app/testing/untranslated'
import {
  hasWrittenStaves,
  isLeadSheet,
  pieceById,
  PIECES,
  PIECES_STORAGE_KEY,
  PIECES_VERSION,
  stavesOf,
} from '@/entities/piece'
import { setPlayback, setPracticeToggle, setScoreView } from '@/features/set-preference'
import { createMemoryStorage, LANDSCAPE_PHONE } from '@/shared/lib'
import { midi } from '@/shared/lib/music'
import * as engine from '@/shared/ui/score/verovio/engine'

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

const openView = (user: ReturnType<typeof userEvent.setup>) => openBandPage(user, 'View')

const viewDone = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
}

async function openPlayer(path: string, options?: Parameters<typeof renderApp>[1]) {
  const opened = await renderApp(path, options)
  act(() => {
    setPlayback(opened.settingsStore, { countdown: 'none' })
    setScoreView(opened.settingsStore, { hands: false })
  })
  return opened
}

describe('Player', () => {
  it.each([
    ['a phone held upright', 'none'],
    ['a phone on its side', LANDSCAPE_PHONE],
  ])(
    'keeps one band on %s: each control its icon, named by its label and title (items 24–26)',
    async (_size, query) => {
      sizedAs(query)
      await openPlayer('/play/bz5')
      const band = await screen.findByRole('banner', { name: 'Still, my soul, be still' })
      const controls = within(band).getAllByRole('button')
      expect(controls.map((control) => control.getAttribute('aria-label'))).toEqual([
        'Back',
        'View',
        'Go to start',
        'Play',
        'Loop',
        'Playback options',
        'Piano keys',
        'Menu',
      ])
      for (const control of controls) {
        const name = control.getAttribute('aria-label') ?? ''
        expect(shownText(control), name).toBe('')
        expect(control.getAttribute('title'), name).toBe(name)
      }
    },
  )

  it('keeps one band on a laptop, its controls in PlayerDesk’s order (item 1)', async () => {
    sizedAs('(min-width: 64rem)')
    await openPlayer('/play/bz5')
    const band = await screen.findByRole('banner', { name: 'Still, my soul, be still' })
    expect(
      within(band)
        .getAllByRole('button')
        .map((control) => control.getAttribute('aria-label') ?? shownText(control)),
    ).toEqual([
      'Close',
      'Still, my soul, be stillOriginal',
      'Go to start',
      'Play',
      'Playback options',
      'Metronome: off',
      'Loop',
      'G major, Transpose',
      'MIDI keyboard',
      'Piano keys',
    ])
    const modes = within(band).getByRole('tablist', { name: 'Mode' })
    expect(within(modes).getByRole('tab', { name: 'Practice' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('says an own song is gone once another tab deletes it', async () => {
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G G G G'] }],
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { piecesStore } = await openPlayer('/play/my-1', { storage })
    await screen.findByRole('button', { name: 'Play' })
    act(() => piecesStore.setState({ songs: [] }))
    expect(await screen.findByRole('link', { name: 'Go to Songs' })).toBeInTheDocument()
  })

  it('shows a song that hides its piano as a lead sheet: the tune’s staff alone (ADR 0114)', async () => {
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G C'] }],
      staves: [{ notes: 'B4/4 | C5/4' }],
      leadSheet: true,
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    await openPlayer('/play/my-1', { storage })
    const staves = () =>
      [...document.querySelectorAll('[data-slot="score"] g.staff[data-staff]')].map((staff) =>
        staff.getAttribute('data-staff'),
      )
    await waitFor(() => expect(staves().length).toBeGreaterThan(0), { timeout: 4000 })
    expect(new Set(staves())).toEqual(new Set(['staff0']))
  })

  it('reads a single-staff song in the clef Display’s Clef chooses, kept for the song (R29 B7)', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G C'] }],
      staves: [{ notes: 'B4/4 | C5/4' }],
      leadSheet: true,
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { router } = await openPlayer('/play/my-1', { storage })
    const display = await openView(user)
    const clef = within(display).getByRole('radiogroup', { name: 'Clef' })
    expect(within(clef).getByRole('radio', { name: /^Original/ })).toBeChecked()
    await user.click(within(clef).getByRole('radio', { name: /^Bass/ }))
    await waitFor(() => expect(router.state.location.search).toMatchObject({ clef: 'bass' }))
    await waitFor(
      () =>
        expect(
          document.querySelector('[data-slot="score"] g.clef use')?.getAttribute('href'),
        ).toMatch(/E062/),
      { timeout: 4000 },
    )
  })

  it('offers no Clef for a song on the piano’s staves', async () => {
    const user = userEvent.setup()
    await openPlayer('/play/bz5')
    const display = await openView(user)
    expect(within(display).queryByRole('radiogroup', { name: 'Clef' })).toBeNull()
  })

  it('plays a song of bars of no chord: its written notes, each bar named by its number (ADR 0114)', async () => {
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['G _'] }],
      hands: { rh: 'B4/4 | D5/4', lh: 'r/4 | r/4' },
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    await openPlayer('/play/my-1', { storage })
    expect(await screen.findByRole('button', { name: 'Bar 1: G' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bar 2' })).toBeInTheDocument()
  })

  it('shows the score as the View’s layout and cards say, remembered for every piece', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await openPlayer('/play/romashki')
    await screen.findByRole('group', { name: 'Keyboard' })
    const view = await openView(user)
    await user.click(
      within(within(view).getByRole('radiogroup', { name: 'Layout' })).getByRole('radio', {
        name: 'Page',
      }),
    )
    expect(settingsStore.getState().scoreView.layout).toBe('page')
    await viewDone(user)
    await waitFor(() =>
      expect(document.querySelector('[data-slot="sheet-page"]')).toBeInTheDocument(),
    )
    const views = within(await openView(user)).getByRole('radiogroup', {
      name: 'Show the music as',
    })
    await user.click(within(views).getByRole('radio', { name: 'Grid' }))
    await viewDone(user)
    const music = document.querySelector<HTMLElement>('[data-area="sheet"]')
    if (!music) throw new Error('the music’s area')
    expect(within(music).queryByRole('region', { name: 'Sheet music' })).not.toBeInTheDocument()
    expect(within(music).getByRole('region', { name: 'Grid' })).toBeInTheDocument()
    const keys = await openBandPage(user, 'Piano keys')
    await user.click(within(keys).getByRole('radio', { name: 'Off' }))
    expect(settingsStore.getState().scoreView).toMatchObject({ music: 'grid', keys: false })
  })

  it('opens Versions in the rail’s panel on a laptop, its place again folding it (item 2)', async () => {
    sizedAs('(min-width: 64rem)')
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5')
    const rail = await screen.findByRole('tablist', { name: 'Panels' })
    expect(within(rail).getByRole('tab', { name: 'Versions' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('radiogroup', { name: 'Versions' })).toBeInTheDocument()
    await user.click(within(rail).getByRole('tab', { name: 'View' }))
    expect(router.state.location.search).toMatchObject({ panel: 'view' })
    expect(screen.getByRole('radiogroup', { name: 'Show the music as' })).toBeInTheDocument()
    await user.click(within(rail).getByRole('tab', { name: 'View' }))
    expect(router.state.location.search).toMatchObject({ panel: 'none' })
    expect(screen.queryByRole('radiogroup', { name: 'Show the music as' })).toBeNull()
  })

  it('opens a song’s chord version from Versions and back to the chords as written', async () => {
    sizedAs('(min-width: 64rem)')
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/cum-va-fi')
    const versions = await screen.findByRole('radiogroup', { name: 'Versions' })
    const walking = within(versions).getByRole('radio', { name: /^Walking bass/ })
    expect(walking).toHaveTextContent('New chords')
    await user.click(walking)
    expect(router.state.location.search).toMatchObject({ harmony: 'walking-bass' })
    expect(within(versions).getByRole('radio', { name: /^Walking bass/ })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await user.click(within(versions).getByRole('radio', { name: /^Original/ }))
    expect(router.state.location.search).not.toHaveProperty('harmony')
  })

  it('names each row of its ☰ apart in Russian (R29 review)', async () => {
    const user = userEvent.setup()
    await openPlayer('/play/bz5', { locale: 'ru' })
    await user.click(await screen.findByRole('button', { name: 'Меню' }))
    const menu = await screen.findByRole('dialog')
    const rows = [...menu.querySelectorAll('button, a')]
      .map((row) => row.textContent)
      .filter((text) => text !== '')
    expect(new Set(rows).size).toBe(rows.length)
  })

  it('offers no Hands in Playback options for music of one hand (R29)', async () => {
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['_ _'] }],
      hands: { rh: 'B4/4 | D5/4', lh: 'r/4 | r/4' },
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    await openPlayer('/play/my-1', { storage })
    const options = await openBandPage(userEvent.setup(), 'Playback options')
    expect(within(options).getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()
    expect(within(options).queryByRole('radiogroup', { name: 'Hands' })).not.toBeInTheDocument()
  })

  it('plays both hands of music of one hand, a hand chosen before forgotten (R29 review)', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const song = {
      id: 'my-1',
      title: 'Morning',
      added: '2026-11-01T09:00:00.000Z',
      key: 'G',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['_ _'] }],
      hands: { rh: 'B4/4 | D5/4', lh: 'r/4 | r/4' },
    }
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [song], nextSong: 2 }, version: PIECES_VERSION }),
    )
    const { audio, router } = await openPlayer('/play/my-1?hands=lh', { storage })
    await waitFor(() => expect(router.state.location.search).not.toHaveProperty('hands'))
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const notes = (audio.played[0]?.sounds ?? []).filter((sound) => sound.kind === 'note')
    expect(notes.length).toBeGreaterThan(0)
  })

  it('docks the keys at the foot, under the music, the band above both (item 9)', async () => {
    await openPlayer('/play/romashki')
    const band = await screen.findByRole('banner', { name: 'Daisy fields' })
    const music = document.querySelector('[data-area="sheet"]')
    if (!music) throw new Error('the music’s area')
    const keys = await screen.findByRole('group', { name: 'Keyboard' })
    expect(music.compareDocumentPosition(keys) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(band.compareDocumentPosition(music) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('sets each part’s volume and the recording’s in Audio, from Playback options (items 5, 26)', async () => {
    const user = userEvent.setup()
    const { audio, settingsStore } = await openPlayer('/play/romashki?tempo=36')
    const options = await openBandPage(user, 'Playback options')
    await user.click(within(options).getByRole('button', { name: /^Audio/ }))
    const page = await screen.findByRole('dialog', { name: 'Audio' })
    expect(
      within(page)
        .getAllByRole('group')
        .map((group) => group.getAttribute('aria-label'))
        .filter((name) => name === 'Upper staff' || name === 'Lower staff' || name === 'Recording'),
    ).toEqual(['Upper staff', 'Lower staff', 'Recording'])
    const upper = within(within(page).getByRole('group', { name: 'Upper staff volume' })).getByRole(
      'slider',
      {
        hidden: true,
      },
    )
    expect(upper).toHaveAttribute('aria-valuenow', '100')
    await user.click(upper)
    await user.keyboard('{ArrowLeft}')
    expect(settingsStore.getState().sound.staves.treble).toBe(95)
    await user.click(
      within(within(page).getByRole('group', { name: 'Recording volume' })).getByRole('slider', {
        hidden: true,
      }),
    )
    await user.keyboard('{ArrowLeft}')
    expect(settingsStore.getState().sound.recording).toBe(95)
    await user.click(within(page).getByRole('button', { name: 'Back' }))
    await viewDone(user)
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings).toHaveLength(1)
    expect(audio.played.length).toBeGreaterThan(0)
  })

  it('counts its bar in large over the music, a beat at a time, then plays (ADR 0105)', async () => {
    const user = userEvent.setup()
    const { audio, settingsStore } = await openPlayer('/play/bz5')
    act(() => setPlayback(settingsStore, { countdown: 'audible' }))
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const clicks = (audio.played[0]?.sounds ?? []).filter((sound) => sound.kind === 'click')
    expect(clicks.length).toBeGreaterThan(1)
    expect(clicks[0]).toMatchObject({ accent: true })
    expect(clicks[1]).toMatchObject({ accent: false })
    act(() => audio.setNow(0.15))
    expect(await screen.findByText(/^Count-in: 4/)).toBeInTheDocument()
    const beat = 60 / 72
    act(() => audio.setNow(0.15 + beat))
    expect(await screen.findByText(/^Count-in: 3/)).toBeInTheDocument()
    act(() => audio.setNow(0.15 + 8 * beat))
    await waitFor(() => expect(screen.queryByText(/^Count-in/)).not.toBeInTheDocument())
  })

  it('plays «Ромашковые поля»’s recording along in Listen, from bar 1, slowed to the chart’s tempo', async () => {
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/romashki')
    const play = await screen.findByRole('button', { name: 'Play' })
    expect(audio.loadedRecordings).toHaveLength(1)
    await user.click(play)
    const [first] = audio.recordings
    expect(first?.play.rate).toBe(72 / 73)
    expect(first?.play.offset).toBe(pieceById('romashki')?.recording?.start)
  })

  it('plays the recording at half the chart’s tempo at 50%', async () => {
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/romashki?tempo=36')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings[0]?.play.rate).toBe(36 / 73)
  })

  it('plays the recording in another key, shifted as far as the music (R34)', async () => {
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/romashki?transpose=2')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings[0]?.play.semitones).toBe(2)
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    const options = await openBandPage(user, 'Playback options')
    await user.click(within(options).getByRole('button', { name: /^Audio/ }))
    const page = await screen.findByRole('dialog', { name: 'Audio' })
    expect(within(page).getByRole('button', { name: 'Half mute Recording' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('plays no recording in Wait mode', async () => {
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/romashki?mode=wait')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings).toEqual([])
  })

  it('plays no recording muted in Audio, written in the URL (A35)', async () => {
    const user = userEvent.setup()
    const { audio, router } = await openPlayer('/play/romashki')
    const options = await openBandPage(user, 'Playback options')
    await user.click(within(options).getByRole('button', { name: /^Audio/ }))
    const page = await screen.findByRole('dialog', { name: 'Audio' })
    await user.click(within(page).getByRole('button', { name: 'Half mute Recording' }))
    await user.click(within(page).getByRole('button', { name: 'Mute Recording' }))
    expect(router.state.location.search).toMatchObject({ staves: 'r0s1' })
    await user.click(within(page).getByRole('button', { name: 'Back' }))
    await viewDone(user)
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings).toEqual([])
  })

  it('opens a song with its title, tempo, hands and sheet music, and records it as practised once it plays', async () => {
    const user = userEvent.setup()
    const { progressStore } = await openPlayer('/play/bz5')
    const sheet = await screen.findByRole('region', { name: 'Sheet music' })
    expect(
      within(sheet).getByRole('heading', { level: 1, name: 'Still, my soul, be still' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Bar 1: G' })).toBeInTheDocument()
    expect(progressStore.getState().practised.bz5).toBeUndefined()
    await user.click(screen.getByRole('button', { name: 'Play' }))
    await waitFor(() => expect(progressStore.getState().practised.bz5).toBeDefined())
  })

  it('reads a stale URL as the piece’s own setup', async () => {
    const { router } = await openPlayer(
      '/play/bz5?transpose=9&tempo=999&mode=step&loop=9-3&swing=yes',
    )
    expect(await screen.findByRole('button', { name: 'Play' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Loop' })).toHaveAttribute('aria-pressed', 'false')
    expect(router.state.location.search).toEqual({})
  })

  it('plays in Listen and stops', async () => {
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/bz5')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.played).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(audio.stops).toBeGreaterThan(0)
  })

  it.each(['page', 'panorama'] as const)(
    'steps the playhead with the music as Listen plays, note by note, %s (ADR 0096, R37)',
    async (layout) => {
      const user = userEvent.setup()
      const { audio, settingsStore } = await openPlayer('/play/bz5')
      act(() => setScoreView(settingsStore, { layout }))
      const playhead = () => {
        const line = document.querySelector<HTMLElement>('[data-slot="playhead"]')
        if (!line) throw new Error('the playhead')
        return Number.parseFloat(line.style.left)
      }
      const standing = await waitFor(playhead)
      await user.click(screen.getByRole('button', { name: 'Play' }))
      const started = audio.played.at(-1)?.at ?? 0
      act(() => audio.setNow(started + 1))
      await waitFor(() => expect(playhead()).toBeGreaterThan(standing))
      await user.click(screen.getByRole('button', { name: 'Pause' }))
    },
  )

  it('falls silent, every key up, when the learner leaves while Listen plays the recording', async () => {
    const user = userEvent.setup()
    const { audio, router } = await openPlayer('/play/romashki')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(audio.recordings).toHaveLength(1)
    act(() => audio.setNow(0.5))
    expect(audio.sounding().size).toBeGreaterThan(0)
    const stops = audio.stops
    await act(() => router.navigate({ to: '/' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Learn' })).toBeInTheDocument()
    expect(audio.stops).toBeGreaterThan(stops)
    expect(audio.sounding().size).toBe(0)
  })

  it('chooses Wait mode in Playback options, in the URL without a history entry, and Listen back (item 6)', async () => {
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5')
    const entries = router.history.length
    const options = await openBandPage(user, 'Playback options')
    const page = within(options).getByRole('radiogroup', { name: 'Mode' })
    await user.click(within(page).getByRole('radio', { name: 'Wait' }))
    expect(router.state.location.search).toMatchObject({ mode: 'wait' })
    expect(router.history.length).toBe(entries)
    expect(within(page).getByRole('radio', { name: 'Wait' })).toBeChecked()
    await user.click(within(page).getByRole('radio', { name: 'Listen' }))
    expect(router.state.location.search).toEqual({})
  })

  it('waits for the notes in Wait mode once playing, says a wrong key, and takes the right ones from MIDI', async () => {
    const user = userEvent.setup()
    const { midi: midiKeyboard } = await openPlayer('/play/bz5?mode=wait&hands=lh')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(await screen.findByText(/^Play /)).toBeInTheDocument()
    const keyboard = screen.getByRole('group', { name: 'Keyboard' })
    const awaited = within(keyboard)
      .getAllByRole('button')
      .filter((key) => /\bbg-hand-/.test(key.className))
      .map((key) => Number(key.dataset.midi))
    expect(awaited.length).toBeGreaterThan(0)
    await user.click(within(keyboard).getByRole('button', { name: 'C sharp 4' }))
    expect(await screen.findByText(/^Not C/)).toBeInTheDocument()
    act(() => {
      for (const key of awaited) midiKeyboard.press(midi(key))
    })
    expect(await screen.findByText('Correct')).toBeInTheDocument()
  })

  it('chooses the hands in Playback options, in every mode, dimming the other staff (item 6)', async () => {
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5')
    const options = await openBandPage(user, 'Playback options')
    const page = within(options).getByRole('radiogroup', { name: 'Hands' })
    await user.click(within(page).getByRole('radio', { name: 'Left hand' }))
    expect(router.state.location.search).toMatchObject({ hands: 'lh' })
    expect(document.querySelector('[data-slot="score"]')).toHaveAttribute('data-muted', 'treble')
    expect(within(page).getByRole('radio', { name: 'Left hand' })).toBeChecked()
  })

  it('loops the bar the cursor is in from the transport, pressed while it loops, and removes the loop', async () => {
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5')
    const transport = await screen.findByRole('toolbar', { name: 'Transport' })
    const loop = within(transport).getByRole('button', { name: 'Loop' })
    await user.click(loop)
    expect(router.state.location.search).toMatchObject({ loop: '1-1' })
    expect(loop).toHaveAttribute('aria-pressed', 'true')
    expect(loop).toHaveAccessibleName('Stop looping')
    expect(await screen.findByRole('slider', { name: 'Loop end' })).toBeInTheDocument()
    await user.click(loop)
    expect(router.state.location.search).not.toHaveProperty('loop')
    expect(loop).toHaveAttribute('aria-pressed', 'false')
  })

  it('lists a chord chart’s parts in the View, each to show alone (item 4)', async () => {
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5')
    const view = await openView(user)
    const parts = within(view).getByRole('region', { name: 'Parts' })
    expect(within(parts).getByRole('switch', { name: 'All parts' })).toBeChecked()
    expect(
      within(parts)
        .getAllByRole('group')
        .map((part) => part.getAttribute('aria-label')),
    ).toEqual(['Upper staff', 'Lower staff'])
    await user.click(within(parts).getByRole('button', { name: 'Solo Lower staff' }))
    expect(router.state.location.search).toMatchObject({ staves: 'u1s0' })
    expect(within(parts).getByRole('switch', { name: 'All parts' })).not.toBeChecked()
    await user.click(within(parts).getByRole('switch', { name: 'All parts' }))
    expect(router.state.location.search).not.toHaveProperty('staves')
  })

  it('offers a score as written alone: its parts in the View, no Simplified version (A35)', async () => {
    const score = PIECES.find(hasWrittenStaves)
    if (!score) throw new Error('no piece is a score')
    const user = userEvent.setup()
    await openPlayer(`/play/${score.id}`)
    const view = await openView(user)
    expect(within(view).getByRole('region', { name: 'Parts' })).toBeInTheDocument()
    await viewDone(user)
    const versions = await openMenuPage(user, /^Versions/)
    expect(
      within(within(versions).getByRole('radiogroup', { name: 'Versions' }))
        .getAllByRole('radio')
        .map((row) => row.textContent),
    ).toEqual([expect.stringMatching(/^Original/)])
  })

  it('shows each staff as its eye says, in the URL; the last in sight stays (A35, item 4)', async () => {
    const withTune = PIECES.find((piece) => stavesOf(piece).length > 0 && !isLeadSheet(piece))
    if (!withTune) throw new Error('no piece has a tune')
    const user = userEvent.setup()
    const { router } = await openPlayer(`/play/${withTune.id}`)
    const parts = within(await openView(user)).getByRole('region', { name: 'Parts' })
    await user.click(within(parts).getByRole('button', { name: 'Hide Melody' }))
    expect(router.state.location.search).toMatchObject({ staves: 't01s0' })
    await user.click(within(parts).getByRole('button', { name: 'Hide Upper staff' }))
    const lower = within(parts).getByRole('button', { name: 'Hide Lower staff' })
    expect(lower).toHaveAttribute('aria-disabled', 'true')
    expect(lower).toHaveAttribute('title', 'Lower staff: the last staff shown')
    await user.click(lower)
    expect(within(parts).getByRole('button', { name: 'Hide Lower staff' })).toBeInTheDocument()
  })

  it('puts no finger numbers on or under the keys, Finger numbers or not: the score prints them (R34)', async () => {
    const { settingsStore } = await openPlayer('/play/bz5')
    const keys = await screen.findByRole('group', { name: 'Keyboard' })
    act(() => setPracticeToggle(settingsStore, 'fingerNumbers', true))
    expect(keys.closest('[data-area="keys"]')?.lastElementChild).toContainElement(keys)
    expect(keys.nextElementSibling).toBeNull()
  })

  it('names the notes on the staff with Named notes, and saves the toggle', async () => {
    const namedHeads = () => document.querySelectorAll('[data-slot="score"] svg g.note-name').length
    const user = userEvent.setup()
    const { settingsStore } = await openPlayer('/play/bz5')
    await waitFor(() => expect(document.querySelector('[data-slot="score"] svg')).not.toBeNull())
    expect(namedHeads()).toBe(0)
    const display = await openView(user)
    await user.click(within(display).getByRole('switch', { name: 'Note names' }))
    expect(settingsStore.getState().practice.namedNotes).toBe(true)
    await waitFor(() => expect(namedHeads()).toBeGreaterThan(0))
  })

  it('still plays when the music cannot be engraved', async () => {
    vi.spyOn(engine, 'engrave').mockRejectedValue(new Error('unreadable'))
    const user = userEvent.setup()
    const { audio } = await openPlayer('/play/bz5')
    expect((await screen.findAllByText('The music can’t be shown.')).length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: 'Play' }))
    expect(audio.played).toHaveLength(1)
  })

  it('speaks Russian on its screen, its ☰ and its pages', async () => {
    const user = userEvent.setup()
    await openPlayer('/play/bz5', { locale: 'ru' })
    await screen.findByRole('button', { name: 'Меню' })
    expect(untranslated(document.body)).toEqual([])
    for (const page of ['Вид', 'Параметры воспроизведения', 'Клавиши']) {
      await user.click(screen.getByRole('button', { name: page }))
      await screen.findByRole('dialog', { name: page })
      expect(untranslated(document.body)).toEqual([])
      await viewDone(user)
    }
    await user.click(screen.getByRole('button', { name: 'Меню' }))
    expect(untranslated(document.body)).toEqual([])
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /^Версии/ }),
    )
    await screen.findByRole('radiogroup', { name: 'Версии' })
    expect(untranslated(document.body)).toEqual([])
  })

  it('offers no walk through the keys for a song', async () => {
    const user = userEvent.setup()
    await openPlayer('/play/bz5')
    await openBandPage(user, 'Playback options')
    expect(screen.queryByRole('combobox', { name: 'Keys' })).not.toBeInTheDocument()
    await viewDone(user)
    await openMenu(user)
    expect(screen.queryByRole('combobox', { name: 'Keys' })).not.toBeInTheDocument()
  })

  it('holds Practice · Edit at the head of ☰, Practice chosen (item 25)', async () => {
    const user = userEvent.setup()
    await openPlayer('/play/bz5')
    const modes = within(await openMenu(user)).getByRole('tablist', { name: 'Mode' })
    expect(within(modes).getByRole('tab', { name: 'Practice' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(within(modes).getByRole('tab', { name: 'Edit' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
  })

  it('shows and hides the keys from the band’s Piano keys, saved (item 9)', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await openPlayer('/play/bz5')
    const keys = await openBandPage(user, 'Piano keys')
    const piano = within(keys).getByRole('radiogroup', { name: 'Piano' })
    expect(within(piano).getByRole('radio', { name: '2D' })).toBeChecked()
    await user.click(within(piano).getByRole('radio', { name: 'Off' }))
    expect(settingsStore.getState().scoreView.keys).toBe(false)
    await user.click(within(piano).getByRole('radio', { name: '2D' }))
    expect(settingsStore.getState().scoreView).toMatchObject({ keys: true, hands: false })
  })

  it('turns to Edit at its cursor’s bar from ☰’s Edit (ADR 0115, item 25)', async () => {
    const user = userEvent.setup()
    const { router } = await openPlayer('/play/bz5?bar=3')
    await waitFor(() => expect(router.state.location.search).not.toHaveProperty('bar'))
    await user.click(within(await openMenu(user)).getByRole('tab', { name: 'Edit' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/edit/bz5'))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/Bar 3, beat 1/))
  })

  it('keeps what the sheet shows in the View’s On the page, none of it in Playback options', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await openPlayer('/play/silent')
    const view = await openView(user)
    const shows = within(view).getByRole('group', { name: 'On the page' })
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
    ]
    const all = within(shows).getAllByRole('switch')
    expect(all).toHaveLength(names.length)
    names.forEach((name, place) =>
      expect(within(shows).getByRole('switch', { name })).toBe(all[place]),
    )
    await user.click(within(view).getByRole('switch', { name: 'Chord positions' }))
    expect(settingsStore.getState().practice.positions).toBe(true)
    await viewDone(user)
    const options = await openBandPage(user, 'Playback options')
    expect(within(options).queryByRole('switch', { name: 'Chord positions' })).toBeNull()
  })
})

describe('the words under the tune (ADR 0097)', () => {
  it('prints the verse under the tune while it plays, and hides it from Score view', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await openPlayer('/play/silent')
    await waitFor(() => expect(document.querySelectorAll('.syl').length).toBeGreaterThan(0))
    expect(document.querySelector('.syl')?.textContent?.trim()).toBe('Si')
    const view = await openView(user)
    const lyrics = within(view).getByRole('switch', { name: 'Lyrics' })
    expect(lyrics).toBeChecked()
    await user.click(lyrics)
    expect(settingsStore.getState().scoreView.lyrics).toBe(false)
    await waitFor(() => expect(document.querySelectorAll('.syl')).toHaveLength(0))
  })
})

describe('a pass played in Wait mode, a lesson done (ADR 0111)', () => {
  const SONG = {
    id: 'my-1',
    title: 'Morning',
    added: '2026-11-01T09:00:00.000Z',
    key: 'C',
    meter: '4/4',
    tempo: 90,
    pattern: 'block',
    sections: [{ kind: 'verse', lines: ['C G'] }],
    hands: { rh: 'C4/4 | D4/4', lh: 'C3/4 | G2/4' },
  }
  const saved = () => {
    const storage = createMemoryStorage()
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { songs: [SONG], nextSong: 2 }, version: PIECES_VERSION }),
    )
    return storage
  }

  it('records a lap of the loop as its bars done', async () => {
    const user = userEvent.setup()
    const { midi: keyboard, progressStore } = await openPlayer('/play/my-1?mode=wait&loop=2-2', {
      storage: saved(),
    })
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(await screen.findByText('Play G D')).toBeInTheDocument()
    act(() => {
      keyboard.press(midi(62))
      keyboard.press(midi(43))
    })
    await waitFor(() =>
      expect(Object.keys(progressStore.getState().lessons)).toEqual(['my-1:bars:2-2']),
    )
  })

  it('records the whole piece played through without a loop', async () => {
    const user = userEvent.setup()
    const { midi: keyboard, progressStore } = await openPlayer('/play/my-1?mode=wait', {
      storage: saved(),
    })
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    act(() => {
      keyboard.press(midi(60))
      keyboard.press(midi(48))
    })
    expect(await screen.findByText('Play G D')).toBeInTheDocument()
    act(() => {
      keyboard.press(midi(62))
      keyboard.press(midi(43))
    })
    await waitFor(() =>
      expect(Object.keys(progressStore.getState().lessons)).toEqual(['my-1:bars:1-2']),
    )
  })
})
