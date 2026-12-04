import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { choose, openBandPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { setMetronome } from '@/features/set-preference'

describe('the Player’s Playback options (item 6, item 26)', () => {
  it('sets how the Player always plays: the count-in off from its Metronome', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/play/bz5')
    const options = await openBandPage(user, 'Playback options')
    await choose(user, options, 'Metronome', 'Off')
    expect(settingsStore.getState().playback).toMatchObject({ countdown: 'none' })
    await choose(user, options, 'Metronome', 'Count-in')
    expect(settingsStore.getState().playback).toMatchObject({ countdown: 'audible' })
  })
})

describe('the Player as its settings say (B7, A27)', () => {
  it('pedals a song written without pedal marks with each chord (R37: no setting)', async () => {
    const user = userEvent.setup()
    const { audio } = await renderApp('/play/bz5')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const pedals = audio.played
      .flatMap((pass) => pass.sounds)
      .filter((sound) => sound.kind === 'pedal')
    expect(pedals.length).toBeGreaterThan(0)
  })

  it('clicks in the Metronome’s sound, its squares set for the song’s meter (A35, A39)', async () => {
    const user = userEvent.setup()
    const { audio, settingsStore } = await renderApp('/play/bz5?click=true')
    act(() => setMetronome(settingsStore, { sound: 'drum' }))
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    const voices = (audio.played[0]?.sounds ?? []).flatMap((sound) =>
      sound.kind === 'click' ? [sound.voice] : [],
    )
    expect(voices.slice(0, 2)).toEqual(['kick', 'hat'])
  })

  it('marks the pedal it plays under; nothing sounds while stopped (A27, R31-P)', async () => {
    const { audio } = await renderApp('/play/bz5')
    await waitFor(() =>
      expect(document.querySelector('style[data-slot="pedal-marks"]')?.textContent).toContain(
        '#ped-0',
      ),
    )
    expect(audio.played).toEqual([])
  })
})
