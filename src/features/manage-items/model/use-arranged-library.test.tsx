import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { CollectionsProvider, composeCollections } from '@/entities/library'
import {
  createPracticeLibraryStore,
  PracticeLibraryStoreProvider,
  setPlaceHidden,
  shelve,
} from '@/entities/practice-library'
import { allLocalesReady } from '@/shared/i18n'
import { HIDDEN, type LibraryItem } from './library-view'
import { useArrangedLibrary } from './use-arranged-library'

await allLocalesReady()

const pattern: LibraryItem = {
  id: 'waltz',
  name: 'Waltz',
  detail: '',
  group: 'dances',
  picture: { kind: 'word', text: 'W', paint: 'sand' },
  link: <a href="/waltz">Waltz</a>,
  favourite: false,
  actions: [],
  hide: { hidden: false, toggle: () => {} },
}

it('hides what a hidden folder holds, and Show on it shows the folder', async () => {
  const store = createPracticeLibraryStore()
  shelve(store, 'accompaniment', (shelf) => setPlaceHidden(shelf, 'dances', true))
  const wrapper = ({ children }: { children: ReactNode }) => (
    <PracticeLibraryStoreProvider store={store}>
      <CollectionsProvider
        repositories={{
          songs: composeCollections([]),
          exercises: composeCollections([]),
          accompaniment: composeCollections([]),
          progressions: composeCollections([]),
          voicings: composeCollections([]),
        }}
      >
        {children}
      </CollectionsProvider>
    </PracticeLibraryStoreProvider>
  )
  const { result, act } = await renderHook(
    () =>
      useArrangedLibrary({
        kind: 'accompaniment',
        items: [pattern],
        groups: [{ id: 'dances', name: 'Dances' }],
        onMove: () => {},
      }),
    { wrapper },
  )
  expect(result.current.items[0]?.group).toBe(HIDDEN)
  const show = result.current.items[0]?.actions.find(({ key }) => key === 'show')
  expect(show?.label).toBe('Show “Dances”')
  await act(() => show?.onSelect?.())
  expect(result.current.items[0]?.group).toBe('dances')
})
