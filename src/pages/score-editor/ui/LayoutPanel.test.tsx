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
            sections: [{ kind: 'verse', lines: ['G G G G'] }],
            hands: { rh: 'G4/4 | A4/4 | B4/4 | G4/4', lh: 'r/4 | r/4 | r/4 | r/4' },
          },
        ],
        nextSong: 2,
      },
      version: PIECES_VERSION,
    }),
  )
  return storage
}

const clefOutline = () =>
  document.querySelector('defs [id^="E050"] path')?.getAttribute('d') ?? undefined

async function choosePageSize(user: ReturnType<typeof userEvent.setup>, size: string) {
  await user.click(screen.getByRole('combobox', { name: /^Page size/ }))
  await user.click(await screen.findByRole('option', { name: size }))
}

describe('the editor’s Layout (A40)', () => {
  it('each group shows on the live page and saves with the score', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await openMenu(user, /^Layout/)
    await user.click(screen.getByRole('radio', { name: 'Landscape' }))
    await choosePageSize(user, 'Letter')
    const top = screen.getByRole('textbox', { name: 'Top' })
    await user.clear(top)
    await user.type(top, '2{Enter}')
    await waitFor(() => expect(clefOutline()).toBeTruthy(), { timeout: 20_000 })
    const bravura = clefOutline()
    await user.click(screen.getByRole('button', { name: /^Bars/ }))
    await user.click(screen.getByRole('button', { name: 'More bars per system' }))
    await user.click(screen.getByRole('button', { name: 'More bars per system' }))
    await user.click(screen.getByRole('button', { name: /^Bar numbers/ }))
    await user.click(screen.getByRole('radio', { name: 'Every bar' }))
    await user.click(screen.getByRole('button', { name: /^Music font/ }))
    await user.click(screen.getByRole('radio', { name: 'Leland' }))
    await user.click(screen.getByRole('button', { name: /^Hide empty staves/ }))
    await user.click(
      within(screen.getByRole('radiogroup', { name: 'Hide empty staves' })).getByRole('radio', {
        name: 'Always',
      }),
    )
    await waitFor(() =>
      expect(piecesStore.getState().songs[0]?.layout).toEqual({
        orientation: 'landscape',
        pageSize: 'letter',
        margins: { top: 2, bottom: 1.5, left: 1.5, right: 1.5 },
        barsPerLine: 2,
        measureNumbers: 'every',
        font: 'Leland',
        hideEmpty: 'always',
      }),
    )
    await waitFor(() => expect(clefOutline()).not.toBe(bravura), { timeout: 20_000 })
  }, 90_000)

  it('Reset, asked first, puts every setting back', async () => {
    const user = userEvent.setup()
    const { piecesStore } = await renderApp('/edit/my-1', { storage: withSong() })
    await openMenu(user, /^Layout/)
    const reset = await screen.findByRole('button', { name: 'Reset' })
    expect(reset).toBeDisabled()
    await choosePageSize(user, 'A3')
    await waitFor(() => expect(piecesStore.getState().songs[0]?.layout).toEqual({ pageSize: 'a3' }))
    await user.click(reset)
    const asked = await screen.findByRole('alertdialog', { name: 'Reset layout?' })
    await user.click(within(asked).getByRole('button', { name: 'Reset' }))
    await waitFor(() => expect(piecesStore.getState().songs[0]).not.toHaveProperty('layout'))
  })
})
