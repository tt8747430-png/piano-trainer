import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import axe from 'axe-core'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import { createOwnLessonsStore, OwnLessonsStoreProvider } from '@/entities/own-lessons'
import { createPatternsStore, PatternsStoreProvider } from '@/entities/pattern'
import { createPiecesStore, PiecesStoreProvider } from '@/entities/piece'
import {
  createPracticeLibraryStore,
  PracticeLibraryStoreProvider,
} from '@/entities/practice-library'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createViewsStore, selectRecentSearches, type ViewsStore } from '@/entities/views'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SearchPalette } from './SearchPalette'

await allLocalesReady()

// The palette reads the stores the app provides and navigates with the router, so it is shown
// here as the only screen of a router of its own, over empty stores.
async function shown(onClose = () => {}) {
  const views = createViewsStore()
  const root = createRootRouteWithContext<{ views: ViewsStore }>()({
    component: () => <SearchPalette initial="" onClose={onClose} />,
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
    context: { views },
  })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <PatternsStoreProvider store={createPatternsStore()}>
          <PracticeLibraryStoreProvider store={createPracticeLibraryStore()}>
            <OwnLessonsStoreProvider store={createOwnLessonsStore()}>
              <PiecesStoreProvider store={createPiecesStore()}>
                <LibraryStoreProvider store={createLibraryStore()}>
                  <RouterProvider router={router} />
                </LibraryStoreProvider>
              </PiecesStoreProvider>
            </OwnLessonsStoreProvider>
          </PracticeLibraryStoreProvider>
        </PatternsStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  const field = page.getByRole('combobox')
  await expect.element(field).toHaveFocus()
  return { router, views, field }
}

describe('the search palette', () => {
  // Its list always shows, so Escape closes the palette, not a popup inside it: the APG combobox
  // check, which wants Escape to collapse the field, does not fit it.
  it('is a named combobox whose Escape closes the palette', async () => {
    const onClose = vi.fn()
    const { field } = await shown(onClose)
    await expect.element(field).toHaveAccessibleName('Search everything')
    await expect.element(field).toHaveAttribute('aria-expanded', 'true')
    await expect.element(page.getByRole('listbox', { name: 'Search' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('finds as you type, opens the highlighted result on Enter, and remembers the search', async () => {
    const onClose = vi.fn()
    const { router, views, field } = await shown(onClose)
    await userEvent.keyboard('metronome')
    // The list follows the typing a render behind, so the highlight is read afresh on each try.
    const highlighted = () =>
      document.getElementById(field.element().getAttribute('aria-activedescendant') ?? '')
        ?.textContent
    await expect.poll(highlighted).toMatch(/Metronome/)
    await userEvent.keyboard('{Enter}')
    expect(onClose).toHaveBeenCalledOnce()
    await expect.poll(() => router.state.location.pathname).toBe('/practice/metronome')
    expect(selectRecentSearches(views.getState())).toEqual(['metronome'])
  })

  it('highlights the result under the pointer', async () => {
    const { field } = await shown()
    await userEvent.keyboard('c')
    const second = page.getByRole('option').nth(1)
    await second.hover()
    await expect
      .poll(() => field.element().getAttribute('aria-activedescendant') === second.element().id)
      .toBe(true)
  })

  it('says when nothing is found, and clears the search', async () => {
    const { field } = await shown()
    await userEvent.keyboard('zzzzqx')
    await expect.element(page.getByRole('option')).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Clear search' }).first().click()
    await expect.element(field).toHaveValue('')
    await expect.element(field).toHaveFocus()
  })

  it('passes axe', async () => {
    await shown()
    await userEvent.keyboard('c')
    // Base UI's focus guards are hidden on purpose: they only send Tab back into the dialog.
    const { violations } = await axe.run(
      { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] },
      {
        rules: {
          region: { enabled: false },
          'landmark-one-main': { enabled: false },
          'page-has-heading-one': { enabled: false },
        },
      },
    )
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    ).toEqual([])
  })
})
