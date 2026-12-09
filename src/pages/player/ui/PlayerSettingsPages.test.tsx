import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { openBandPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { setMetronome } from '@/features/set-preference'

describe('the Player’s Playback options (item 6, item 26)', () => {
  it('sets how the Player always plays: the count-in off from its Metronome', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/play/bz5')
    const options = await openBandPage(user, 'Playback options')
    await user.click(within(options).getByRole('button', { name: /^Metronome/ }))
    const metronome = await screen.findByRole('dialog', { name: 'Metronome' })
    await user.click(within(metronome).getByRole('radio', { name: 'Off' }))
    expect(settingsStore.getState().playback).toMatchObject({ countdown: 'none' })
    await user.click(within(metronome).getByRole('radio', { name: 'Count-in' }))
    expect(settingsStore.getState().playback).toMatchObject({ countdown: 'audible' })
  })
})

describe('the Player as its settings say (B7, A27)', () => {
  it('pedals a song only where its score marks it, a song written without marks with none (R37: no setting)', async () => {
    const user = userEvent.setup()
    const pedalsOf = (audio: { played: readonly { sounds: readonly { kind: string }[] }[] }) =>
      audio.played.flatMap((pass) => pass.sounds).filter((sound) => sound.kind === 'pedal')
    const unmarked = await renderApp('/play/bz5')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(unmarked.audio.played.length).toBeGreaterThan(0)
    expect(pedalsOf(unmarked.audio)).toEqual([])
    unmarked.unmount()
    const marked = await renderApp('/play/voi-canta')
    await user.click(await screen.findByRole('button', { name: 'Play' }))
    expect(pedalsOf(marked.audio).length).toBeGreaterThan(0)
  }, 30_000)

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
    const { audio } = await renderApp('/play/voi-canta')
    await waitFor(() =>
      expect(document.querySelector('style[data-slot="pedal-marks"]')?.textContent).toContain(
        '#ped-0',
      ),
    )
    expect(audio.played).toEqual([])
  })
})
