import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { openMenu } from '@/app/testing/editor-gear'
import { renderApp } from '@/app/testing/render-app'
import { PIECES_STORAGE_KEY, PIECES_VERSION } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'

const withSong = () => {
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
            tempo: 90,
            pattern: 'r1',
            staves: [{ name: 'Voice', notes: 'G4/4' }],
            sections: [{ kind: 'verse', lines: ['G G G G'] }],
          },
        ],
        nextSong: 2,
      },
      version: PIECES_VERSION,
    }),
  )
  return storage
}

describe('the editor’s palette (R31-E)', () => {
  it('shows the category chosen in the strip, opens the palette on it, and opens on it the next time', async () => {
    const user = userEvent.setup()
    const storage = withSong()
    const first = await renderApp('/edit/my-1', { storage })
    const kinds = await screen.findByRole('tablist', { name: 'Palette categories' })
    expect(within(kinds).queryByRole('tab', { name: 'Recent' })).not.toBeInTheDocument()
    await user.click(within(kinds).getByRole('tab', { name: 'Note' }))
    expect(within(kinds).getByRole('tab', { name: 'Note' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      within(await screen.findByRole('region', { name: 'Note' })).getByRole('button', {
        name: 'Replace',
      }),
    ).toBeInTheDocument()
    await user.click(within(kinds).getByRole('tab', { name: 'Dynamics' }))
    expect(within(kinds).getByRole('tab', { name: 'Dynamics' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(within(kinds).getByRole('tab', { name: 'Note' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
    expect(await screen.findByRole('region', { name: 'Dynamics' })).toBeInTheDocument()
    expect(first.settingsStore.getState().paletteCategory).toBe('dynamics')
    await waitFor(() =>
      expect(storage.getItem('pt-settings')).toContain('"paletteCategory":"dynamics"'),
    )
    first.unmount()
    await renderApp('/edit/my-1', { storage })
    expect(
      within(await screen.findByRole('tablist', { name: 'Palette categories' })).getByRole('tab', {
        name: 'Dynamics',
      }),
    ).toHaveAttribute('aria-selected', 'true')
  })

  it('unfolds to every section as titled grids, and folds again', async () => {
    const user = userEvent.setup()
    const { settingsStore } = await renderApp('/edit/my-1', { storage: withSong() })
    const kinds = await screen.findByRole('tablist', { name: 'Palette categories' })
    expect(screen.queryByRole('region', { name: 'Note' })).not.toBeInTheDocument()
    await user.click(within(kinds).getByRole('tab', { name: 'Note' }))
    const notes = await screen.findByRole('region', { name: 'Note' })
    expect(within(notes).getByRole('button', { name: 'Replace' })).toBeInTheDocument()
    expect(within(notes).getByRole('button', { name: 'Double dotted' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Dynamics' })).toBeInTheDocument()
    expect(settingsStore.getState().paletteFolded).toBe(false)
    const [fold] = screen.getAllByRole('button', { name: 'Fold the palette' })
    if (!fold) throw new Error('Fold the palette')
    await user.click(fold)
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Note' })).toBeNull())
    expect(settingsStore.getState().paletteFolded).toBe(true)
  })
})

describe('the editor’s Instruments (A40)', () => {
  it('solo and solo again, the eye, New instrument’s page and Delete, the staves in the URL as the Player’s', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/edit/my-1', { storage: withSong() })
    await openMenu(user, /^Instruments/)
    const list = await screen.findByRole('list', { name: 'Instruments' })
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([expect.stringContaining('Voice'), expect.stringContaining('Piano')])
    await user.click(screen.getByRole('button', { name: 'Hide Voice' }))
    await waitFor(() => expect(router.state.location.search).toMatchObject({ staves: 't01s0' }))
    await user.click(screen.getByRole('button', { name: 'Solo Piano' }))
    await waitFor(() => expect(router.state.location.search).toMatchObject({ staves: 't00s0' }))
    expect(screen.getByRole('button', { name: 'Solo Piano' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await user.click(screen.getByRole('button', { name: 'Solo Piano' }))
    await waitFor(() => expect(router.state.location.search).toMatchObject({ staves: 't01s0' }))
    expect(screen.getByRole('button', { name: 'Solo Piano' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await user.click(screen.getByRole('button', { name: 'New instrument' }))
    await user.click(await screen.findByRole('button', { name: 'Tenor' }))
    const updated = await screen.findByRole('list', { name: 'Instruments' })
    expect(await within(updated).findByText('Tenor')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'More for Voice' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await waitFor(() => expect(within(updated).queryByText('Voice')).toBeNull())
    expect(await screen.findByText('Deleted Voice')).toBeInTheDocument()
    expect(router.state.location.search).not.toHaveProperty('staves')
  })
})
