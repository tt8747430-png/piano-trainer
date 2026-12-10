import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { openBandPage, openMenu, openMenuPage } from '@/app/testing/player-band'
import { renderApp } from '@/app/testing/render-app'
import { stubMatchMedia } from '@/shared/test/match-media'

const rows = (place: HTMLElement) =>
  within(place)
    .getAllByRole('button')
    .map((row) => row.getAttribute('aria-label') ?? row.textContent?.trim())

describe('the Player’s phone band and ☰ (items 24–26)', () => {
  it('holds in its band Back, View, the transport, Piano keys and ☰; no Tools', async () => {
    await renderApp('/play/bz5')
    const band = await screen.findByRole('banner', { name: 'Still, my soul, be still' })
    expect(
      within(band)
        .getAllByRole('button')
        .map((control) => control.getAttribute('aria-label')),
    ).toEqual([
      'Back',
      'View',
      'Go to start',
      'Play',
      'Loop',
      'Playback options',
      'Piano keys',
      'Menu',
    ])
    expect(screen.queryByRole('button', { name: 'Tools' })).not.toBeInTheDocument()
  })

  it('lists in ☰ the song’s places, then its files', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5')
    const menu = await openMenu(user)
    expect(within(menu).getByRole('tab', { name: 'Practice' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(rows(menu).filter((row) => row !== 'Practice' && row !== 'Edit')).toEqual([
      'Versions, Original',
      'Transpose, G major',
      'MIDI keyboard, Not connected',
      'Recordings, 0',
      'Annotate',
      'Duplicate',
      'Share link',
      'Export',
      'Print',
    ])
  })

  it('opens the View: its views and their options, Page or Panorama', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5')
    const view = await openBandPage(user, 'View')
    expect(within(view).getByRole('radiogroup', { name: 'Show the music as' })).toBeInTheDocument()
    expect(within(view).getByRole('radiogroup', { name: 'Layout' })).toBeInTheDocument()
  })

  it('chooses the version in ☰’s Versions', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/play/bz5')
    const page = await openMenuPage(user, /^Versions/)
    const versions = within(page).getByRole('radiogroup', { name: 'Versions' })
    expect(within(versions).getByRole('radio', { name: /^Original/ })).toBeChecked()
    await user.click(within(versions).getByRole('radio', { name: /^Simplified/ }))
    expect(router.state.location.search).toMatchObject({ version: 'simple' })
  })

  it('opens Transpose from ☰’s Transpose', async () => {
    const user = userEvent.setup()
    await renderApp('/play/bz5')
    const transpose = await openMenuPage(user, /^Transpose/)
    expect(within(transpose).getByRole('button', { name: 'Down a semitone' })).toBeInTheDocument()
  })

  it('annotates the place the cursor is in, typed, saved with the song (R29 B8, D7)', async () => {
    stubMatchMedia({ dark: true })
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/play/bz5')
    await user.click(await screen.findByRole('button', { name: /^Still, my soul, be still/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Annotate' }))
    const bar = await screen.findByRole('toolbar', { name: 'Annotations' })
    await user.click(within(bar).getByRole('button', { name: 'Pause' }))
    await user.click(within(bar).getByRole('button', { name: 'Fingering' }))
    await user.click(await screen.findByRole('button', { name: '3' }))
    expect(piecesStore.getState().annotations.bz5).toEqual([
      { at: 0, staff: 'treble', kind: 'pause' },
      { at: 0, staff: 'treble', kind: 'fingering', value: 3 },
    ])
    await user.click(within(bar).getByRole('button', { name: 'Clear the marks here' }))
    expect(piecesStore.getState().annotations).toEqual({})
    await user.click(within(bar).getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('toolbar', { name: 'Annotations' })).toBeNull()
  })
})
