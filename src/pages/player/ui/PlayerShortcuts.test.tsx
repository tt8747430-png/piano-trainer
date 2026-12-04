import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { openBandPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'

describe('the Player’s shortcuts', () => {
  it('plays and stops on Space', async () => {
    const user = userEvent.setup()
    const { audio } = await renderApp('/play/bz5')
    await screen.findByRole('button', { name: 'Play' })
    await user.keyboard(' ')
    expect(audio.played).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it('keeps Space for Play after a button was pressed with the pointer', async () => {
    const user = userEvent.setup()
    const { audio, router } = await renderApp('/play/bz5')
    await user.click(await screen.findByRole('button', { name: 'Loop' }))
    await user.keyboard(' ')
    expect(audio.played).toHaveLength(1)
    expect(router.state.location.search).toMatchObject({ loop: '1-1' })
  })

  it('steps on the arrows and goes back to the first bar on Home', async () => {
    const user = userEvent.setup()
    const { audio } = await renderApp('/play/bz5')
    await screen.findByRole('button', { name: 'Play' })
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}')
    expect(audio.played).toHaveLength(3)
    await user.keyboard('{Home}')
    expect(screen.getByRole('button', { name: 'Bar 1: G' })).toHaveAttribute('aria-current', 'step')
  })

  it('takes the tempo 5% down and up, and loops the bar on R', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/play/bz5')
    await screen.findByRole('button', { name: 'Play' })
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(router.state.location.search).toMatchObject({ tempo: 65 })
    const options = await openBandPage(user, 'Playback options')
    expect(within(options).getByText('0.9×')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.keyboard('{ArrowUp}')
    expect(router.state.location.search).toMatchObject({ tempo: 68 })
    await user.keyboard('r')
    expect(router.state.location.search).toMatchObject({ loop: '1-1' })
    await user.keyboard('r')
    expect(router.state.location.search).not.toHaveProperty('loop')
  })

  it('moves the loop’s far end with Shift and the arrows, Home and End, and lets it go on Escape (ADR 0096)', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/play/bz5')
    await screen.findByRole('button', { name: 'Play' })
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(router.state.location.search).toMatchObject({ loop: '1-2' })
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(router.state.location.search).toMatchObject({ loop: '1-3' })
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(router.state.location.search).toMatchObject({ loop: '1-2' })
    await user.keyboard('{Shift>}{Home}{/Shift}')
    expect(router.state.location.search).toMatchObject({ loop: '1-1' })
    await user.keyboard('{Shift>}{End}{/Shift}')
    expect(String(router.state.location.search.loop)).toMatch(/^1-\d+$/)
    await user.keyboard('{Escape}')
    expect(router.state.location.search).not.toHaveProperty('loop')
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it('closes on Escape, back to the song', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5')
    await screen.findByRole('button', { name: 'Play' })
    await user.keyboard('{Escape}')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Still, my soul, be still' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Practise' })).toBeInTheDocument()
  })

  it('names each button of the transport on hover, as the phone’s band draws it', async () => {
    await renderApp('/play/bz5')
    const transport = await screen.findByRole('toolbar', { name: 'Transport' })
    for (const name of ['Go to start', 'Play', 'Loop', 'Playback options'])
      expect(within(transport).getByRole('button', { name })).toHaveAttribute('title', name)
  })
})
