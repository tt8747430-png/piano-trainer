import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/app/testing/render-app'
import { untranslated } from '@/app/testing/untranslated'
import { PIECES_STORAGE_KEY, PIECES_VERSION } from '@/entities/piece'
import type { FakeMidi } from '@/shared/api/midi'
import { createMemoryStorage, SHORTEST_PRESS_MS } from '@/shared/lib'
import { midi } from '@/shared/lib/music'

const DAY = '2026-10-25T10:00:00.000Z'

const IN_TIME = 'click=true'

async function holdAndLetGo(keyboard: FakeMidi, ...keys: number[]) {
  act(() => {
    for (const key of keys) keyboard.press(midi(key))
  })
  await act(() => new Promise((done) => setTimeout(done, SHORTEST_PRESS_MS + 10)))
  act(() => {
    for (const key of keys) keyboard.release(midi(key))
  })
  await act(() => new Promise((done) => setTimeout(done, 0)))
}

async function opened() {
  await screen.findByRole('heading', { level: 1 })
}

const rowsOf = (group: string) =>
  within(screen.getByRole('region', { name: group }))
    .getAllByRole('link')
    .map((row) => [row.textContent.trim(), row.getAttribute('href')])

function savedSong(song: object) {
  const storage = createMemoryStorage()
  storage.setItem(
    PIECES_STORAGE_KEY,
    JSON.stringify({
      state: {
        songs: [
          {
            id: 'my-1',
            title: 'Morning',
            added: '2026-11-01T09:00:00.000Z',
            key: 'G',
            meter: '4/4',
            tempo: 80,
            ...song,
          },
        ],
        nextSong: 2,
      },
      version: PIECES_VERSION,
    }),
  )
  return storage
}

describe('a section’s page (ADR 0111)', () => {
  it('opens every group, each with its ⓘ', async () => {
    const user = userEvent.setup()
    await renderApp('/songs/bz5/sections/2')
    for (const name of ['Chords', 'In time', 'One change at a time', 'Pattern']) {
      expect(await screen.findByRole('region', { name })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: `About ${name}` })).toBeInTheDocument()
    }
    expect(screen.getAllByRole('link', { name: /^Em · D\/F♯/ }).length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: 'About In time' }))
    expect(await screen.findByText(/with the click on/)).toBeInTheDocument()
  })

  it('teaches the chorus: its card, its sequences, its changes one at a time, its pattern', async () => {
    await renderApp('/songs/bz5/sections/2')
    await opened()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Learn the Chorus' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Chorus · bars 9–18')).toBeInTheDocument()
    expect(screen.getByText('Em · D/F♯ · G · Am · C · Dsus4 · D7 · D')).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'Chords' }))
        .getAllByRole('button', { name: /^Learn/ })
        .map((row) => row.textContent),
    ).toEqual([
      'Learn Em 0 of 3',
      'Learn D/F♯ 0 of 3',
      'Learn G 0 of 3',
      'Learn Am 0 of 3',
      'Learn C 0 of 3',
      'Learn Dsus4 0 of 3',
      'Learn D7 0 of 3',
      'Learn D 0 of 3',
    ])
    expect(rowsOf('In time')).toEqual([
      ['Em · D/F♯ · G · Am · Em · C · Dsus4 · D7', `/play/bz5?loop=9-12&${IN_TIME}`],
      ['Em · D/F♯ · G · Am · Em · C · D', `/play/bz5?loop=13-16&${IN_TIME}`],
      ['Em · C · D', `/play/bz5?loop=17-18&${IN_TIME}`],
    ])
    expect(rowsOf('One change at a time').slice(0, 3)).toEqual([
      ['Em → D/F♯', '/play/bz5?loop=9-9&mode=wait'],
      ['D/F♯ → G', '/play/bz5?loop=9-10&mode=wait'],
      ['G → Am', '/play/bz5?loop=10-11&mode=wait'],
    ])
    expect(rowsOf('Pattern')).toEqual([
      ['4 · Harmonic figuration · On Em', '/play/bz5?loop=17-17&keys=true'],
    ])
  })

  it('says how many times a section of one run goes round, and loops one round', async () => {
    await renderApp('/songs/bz5/sections/1')
    await opened()
    expect(await screen.findByText('2×')).toBeInTheDocument()
    expect(screen.getAllByText('G · C · Em · G/B · C · C/E · Dsus4 · D/F♯').length).toBeGreaterThan(
      0,
    )
    expect(rowsOf('In time')).toEqual([
      ['G · C · Em · G/B · C · C/E · Dsus4 · D/F♯', `/play/bz5?loop=1-4&${IN_TIME}`],
    ])
    expect(screen.getByRole('link', { name: 'Practise' })).toHaveAttribute(
      'href',
      '/play/bz5?loop=1-8',
    )
  })

  it('checks a lesson once a pass over its bars is done, and opens the Player looping it', async () => {
    const user = userEvent.setup()
    const { progressStore, router } = await renderApp('/songs/bz5/sections/2')
    await opened()
    const first = await screen.findByRole('link', { name: /^Em · D\/F♯ · G · Am · Em · C · Dsus4/ })
    expect(first).not.toHaveTextContent('Done')
    act(() => progressStore.setState({ lessons: { 'bz5:bars:9-12': DAY } }))
    expect(first).toHaveAccessibleName('Em · D/F♯ · G · Am · Em · C · Dsus4 · D7 Done')
    await user.click(first)
    await waitFor(() => expect(router.state.location.pathname).toBe('/play/bz5'))
    expect(router.state.location.search).toMatchObject({
      loop: '9-12',
      click: true,
    })
  })

  it('opens a change in time in Listen with the click on for the visit, one change in Wait mode (ADR 0111)', async () => {
    const user = userEvent.setup()
    const { router, settingsStore, viewsStore } = await renderApp('/songs/bz5/sections/2')
    act(() => viewsStore.setState({ views: { '/play/bz5': { mode: 'wait' } } }))
    await opened()
    await user.click(await screen.findByRole('link', { name: 'Em · C · D' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/play/bz5'))
    expect(router.state.location.search).toEqual({ loop: '17-18', click: true })
    await user.click(await screen.findByRole('button', { name: /^Practice/ }))
    const practice = await screen.findByRole('dialog', { name: 'Practice' })
    const metronome = within(practice).getByRole('radiogroup', { name: 'Metronome' })
    expect(within(metronome).getByRole('radio', { name: 'On' })).toBeChecked()
    await user.keyboard('{Escape}')
    expect(settingsStore.getState().practice.metronome).toBe(false)
    expect(viewsStore.getState().views['/play/bz5']).toEqual({})
    act(() => router.history.back())
    await waitFor(() => expect(router.state.location.pathname).toBe('/songs/bz5/sections/2'))
    await opened()
    await user.click(await screen.findByRole('link', { name: 'Em → D/F♯' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/play/bz5'))
    expect(router.state.location.search).toEqual({ loop: '9-9', mode: 'wait' })
  })

  it('learns a chord held three times in its sheet, on a MIDI keyboard, and checks it', async () => {
    const user = userEvent.setup()
    const { midi: keyboard, progressStore } = await renderApp('/songs/bz5/sections/2')
    await opened()
    const row = await screen.findByRole('button', { name: 'Learn Em 0 of 3' })
    expect(row.querySelector('[data-slot="row-chevron"]')).toBeInTheDocument()
    await user.click(row)
    const sheet = await screen.findByRole('dialog', { name: 'Em chord' })
    expect(within(sheet).getByText('Hold it on the keys')).toBeInTheDocument()
    await holdAndLetGo(keyboard, 52, 67, 71)
    expect(await within(sheet).findByText('1 of 3')).toBeInTheDocument()
    expect(row).toHaveTextContent('1 of 3')
    expect(progressStore.getState().holds).toEqual({ 'bz5:chord:Em': 1 })
    await holdAndLetGo(keyboard, 52, 67, 71)
    await holdAndLetGo(keyboard, 52, 67, 71)
    expect(await within(sheet).findByText('Learned')).toBeInTheDocument()
    expect(Object.keys(progressStore.getState().lessons)).toEqual(['bz5:chord:Em'])
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(row).toHaveAccessibleName('Learn Em Done')
    await user.click(row)
    expect(
      await within(await screen.findByRole('dialog', { name: 'Em chord' })).findByText('Learned'),
    ).toBeInTheDocument()
  })

  it('prints its chords with ♯ and ♭, keeping a chord learned under its symbol as written', async () => {
    const user = userEvent.setup()
    const { midi: keyboard, progressStore } = await renderApp('/songs/bz2/sections/1')
    await opened()
    expect(await screen.findByText('2×')).toBeInTheDocument()
    expect(screen.getAllByText('C♯m · F♯m · F♯m/D♯ · G♯ · C♯m').length).toBeGreaterThan(0)
    expect(rowsOf('One change at a time')[0]).toEqual(['C♯m → F♯m', '/play/bz2?loop=2-3&mode=wait'])
    expect(rowsOf('Pattern')[0]?.[0]).toMatch(/On C♯m$/)
    await user.click(screen.getByRole('button', { name: /^Learn F♯m\/D♯/ }))
    const sheet = await screen.findByRole('dialog', { name: 'F♯m/D♯ chord' })
    await holdAndLetGo(keyboard, 51, 54, 57, 61)
    expect(await within(sheet).findByText('1 of 3')).toBeInTheDocument()
    expect(progressStore.getState().holds).toEqual({ 'bz2:chord:F#m/D#': 1 })
  })

  it('goes back to the song’s page, opened directly', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/songs/bz5/sections/3')
    await opened()
    await user.click(await screen.findByRole('button', { name: 'Back' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/songs/bz5'))
  })

  it.each([
    '/songs/bz5/sections/4',
    '/songs/bz5/sections/0',
    '/songs/bz5/sections/verse',
    '/songs/nowhere/sections/1',
    '/songs/ex3/sections/1',
    '/practice/accompaniment/studies/bz5/sections/1',
    '/songs/bz4/sections/1',
  ])('is not found at %s', async (path) => {
    await renderApp(path)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument()
  })

  it('teaches a study’s section on its shelf, back to the study', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/practice/accompaniment/studies/ex3/sections/1')
    await opened()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Learn the Practice' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Practise' })).toHaveAttribute(
      'href',
      '/play/ex3?loop=1-8',
    )
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/practice/accompaniment/studies/ex3'),
    )
  })

  it('loops a section with its repeats as the Player plays it, every pass (ADR 0097)', async () => {
    const storage = savedSong({
      pattern: 'r2',
      sections: [
        { kind: 'verse', lines: ['|: Em D :| C'] },
        { kind: 'chorus', lines: ['G D'] },
      ],
    })
    await renderApp('/songs/my-1/sections/1', { storage })
    await opened()
    expect(await screen.findByRole('link', { name: 'Practise' })).toHaveAttribute(
      'href',
      '/play/my-1?loop=1-5',
    )
    expect(rowsOf('One change at a time')).toEqual([
      ['Em → D', '/play/my-1?loop=1-2&mode=wait'],
      ['D → Em', '/play/my-1?loop=2-3&mode=wait'],
      ['D → C', '/play/my-1?loop=4-5&mode=wait'],
    ])
  })

  it('has nothing to learn in a section of no chord symbol, and no pattern for one written out', async () => {
    const storage = savedSong({
      pattern: 'r2',
      sections: [{ kind: 'verse', lines: ['_ _'] }],
      hands: { rh: 'B4/4 | D5/4', lh: 'r/4 | r/4' },
    })
    await renderApp('/songs/my-1/sections/1', { storage })
    await opened()
    expect(await screen.findByText('No chord symbols')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('reads in Russian', async () => {
    await renderApp('/songs/bz5/sections/2', { locale: 'ru' })
    await opened()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Учим раздел «Припев»' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Em → D/F♯' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'В темпе' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Учим Em/ })).toBeInTheDocument()
    expect(untranslated(document.body)).toEqual([])
  })
})
