import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { choose, openMenuPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { untranslated } from '@/app/testing/untranslated'
import { setMidi } from '@/features/set-preference'
import { createMemoryStorage } from '@/shared/lib'

const midiRow = () =>
  within(screen.getByRole('region', { name: 'Piano' })).getByRole('link', {
    name: /^MIDI keyboard/,
  })

describe('Settings › MIDI keyboard', () => {
  it('is a row of Settings’ Piano group that shows its state at its right and opens the MIDI screen', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/settings')
    await screen.findByRole('region', { name: 'Piano' })
    expect(midiRow()).toHaveTextContent(/MIDI keyboard\s*Not connected/)
    await user.click(midiRow())
    expect(await screen.findByRole('heading', { level: 1, name: 'MIDI keyboard' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/settings/connect-piano')
  })

  it('names the keyboard connected in the Settings row', async () => {
    const { midi } = await renderApp('/settings')
    await screen.findByRole('region', { name: 'Piano' })
    await act(() => midi.connect())
    expect(midiRow()).toHaveTextContent(/MIDI keyboard\s*Keyboard/)
  })

  it('lists the keyboard heard once MIDI input is on, with what it has, and sets Sound from the app on its own', async () => {
    const user = userEvent.setup()
    const { settingsStore, midi } = await renderApp('/settings/connect-piano')
    const keyboards = await screen.findByRole('list', { name: 'Keyboards' })
    expect(keyboards).toHaveTextContent('Keyboard is set to None')
    expect(screen.getByRole('button', { name: 'About Keyboard' })).toBeInTheDocument()
    await act(() => midi.connect())
    await waitFor(() => expect(within(keyboards).getAllByRole('listitem')).toHaveLength(1))
    expect(within(keyboards).getByRole('listitem')).toHaveTextContent(/^Keyboard\s*Keys$/)
    const sound = screen.getByRole('switch', { name: 'Sound from the app' })
    const was = settingsStore.getState().midi.sound
    await user.click(sound)
    expect(settingsStore.getState().midi).toEqual({
      input: true,
      device: null,
      sound: !was,
      suspend: false,
      softest: 0,
      filterControllers: false,
      chordWindow: 'normal',
      commands: { next: null, play: null, previous: null, undo: null },
    })
  })

  it('turns MIDI input off with the MIDI keyboard’s None: the keyboard is no longer heard, nor reconnected as the app opens', async () => {
    const user = userEvent.setup()
    const storage = createMemoryStorage()
    const player = await renderApp('/play/bz5', { storage })
    await act(() => player.midi.connect())
    const page = await openMenuPage(user, /^MIDI keyboard/)
    await choose(user, page, 'Keyboard', 'None')
    expect(player.midi.current()).toEqual({ state: 'off' })
    expect(player.settingsStore.getState().midi.input).toBe(false)
    player.unmount()
    const { midi } = await renderApp('/settings/connect-piano', { storage })
    expect(await screen.findByRole('list', { name: 'Keyboards' })).toHaveTextContent(
      'Keyboard is set to None',
    )
    expect(midi.current()).toBeNull()
  })

  it('says no device is connected, with an empty state', async () => {
    const { midi } = await renderApp('/settings/connect-piano')
    await screen.findByRole('list', { name: 'Keyboards' })
    act(() => midi.setStatus({ state: 'no-device' }))
    expect(await screen.findByText('No MIDI keyboard connected')).toBeInTheDocument()
  })

  it('keeps a keyboard chosen while it is away, saying it is not connected, under the keyboards heard', async () => {
    const { settingsStore, midi } = await renderApp('/settings/connect-piano')
    const keyboards = await screen.findByRole('list', { name: 'Keyboards' })
    act(() => setMidi(settingsStore, { device: 'Piano' }))
    act(() => midi.setStatus({ state: 'away', device: 'Piano', devices: ['Keyboard'] }))
    await waitFor(() => expect(within(keyboards).getAllByRole('listitem')).toHaveLength(2))
    expect(
      within(keyboards)
        .getAllByRole('listitem')
        .map((row) => row.textContent),
    ).toEqual(['KeyboardKeys', 'PianoNot connected'])
    expect(settingsStore.getState().midi.device).toBe('Piano')
  })

  it('says why where the browser has no Web MIDI, its ⓘ which browsers have it', async () => {
    const user = userEvent.setup()
    await renderApp('/settings/connect-piano', { webMidi: false })
    const said = await screen.findByText('This browser can’t connect a MIDI keyboard.')
    expect(said.closest('[role="status"]')).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'About This browser can’t connect a MIDI keyboard.' }),
    )
    expect(await screen.findByRole('dialog')).toHaveTextContent(/Safari, and every browser/)
  })

  it('says MIDI access was blocked, its ⓘ how to allow it', async () => {
    const user = userEvent.setup()
    const { midi } = await renderApp('/settings/connect-piano')
    await screen.findByRole('list', { name: 'Keyboards' })
    act(() => midi.setStatus({ state: 'denied' }))
    expect(await screen.findByText('MIDI access was blocked.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'About MIDI access was blocked.' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent(/site settings/)
  })

  it('shows how a Bluetooth keyboard pairs, on a page of its own', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/settings/connect-piano')
    await user.click(
      await screen.findByRole('link', { name: /^Connect a Bluetooth MIDI keyboard/ }),
    )
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Connect a Bluetooth MIDI keyboard' }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe('/settings/connect-piano/bluetooth')
    expect(screen.getByText(/Audio MIDI Setup/)).toBeInTheDocument()
  })

  it('reads in Russian, with nothing left in English', async () => {
    await renderApp('/settings/connect-piano', { locale: 'ru' })
    await screen.findByRole('list', { name: 'Клавиатуры' })
    expect(untranslated(document.body)).toEqual([])
  })
})
