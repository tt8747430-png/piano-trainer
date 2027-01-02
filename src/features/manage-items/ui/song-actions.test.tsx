import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  CollectionsProvider,
  composeCollections,
  createLibraryStore,
  LibraryStoreProvider,
  libraryCatalog,
} from '@/entities/library'
import {
  composeSongs,
  createPiecesStore,
  editableSongs,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
  useRepertoire,
} from '@/entities/piece'
import { useTranslation } from 'react-i18next'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { archiveSongs } from '../archive-songs'
import { songActions } from '../model/song-actions'
import { trashSongs } from '../trash-song'
import { useSongActions } from './use-song-actions'

await allLocalesReady()

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

function SongMenu({ id }: { id: string }) {
  const { t } = useTranslation(['songs', 'common'])
  const song = useRepertoire().entry(id)
  if (!song) throw new Error('The song is there')
  return songActions(useSongActions(song).acts, t).map((each) => (
    <button key={each.key} type="button" onClick={each.onSelect}>
      {each.label}
    </button>
  ))
}

it.each([
  ['the library', undefined, ['Add to playlist', 'Archive']],
  ['the Archive', archiveSongs, ['Restore']],
  ['the Trash', trashSongs, ['Restore']],
])('offers a song in %s what can be done there', async (_where, put, offered) => {
  const library = createLibraryStore(saving())
  const pieces = createPiecesStore(saving())
  const songs = composeSongs([personalSongSource(pieces)])
  const song = songs.making?.create('Jingle Bells', MUSIC)
  if (!song) throw new Error('A song can be made')
  put?.(library, libraryCatalog(editableSongs(songs)), [song])
  await render(
    <SignedOut>
      <PiecesStoreProvider store={pieces}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={library}>
            <CollectionsProvider
              repositories={{
                songs: composeCollections([]),
                exercises: composeCollections([]),
                accompaniment: composeCollections([]),
                progressions: composeCollections([]),
                voicings: composeCollections([]),
              }}
            >
              <SongMenu id={song} />
            </CollectionsProvider>
          </LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    </SignedOut>,
  )
  await expect
    .poll(() =>
      page
        .getByRole('button')
        .elements()
        .map((each) => each.textContent),
    )
    .toEqual(offered)
  if (!put) return
  await page.getByRole('button', { name: 'Restore' }).click()
  expect(library.getState()).toMatchObject({ home: [song], archive: [], trash: [] })
})
