import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import {
  composeSongs,
  createPiecesStore,
  isPiece,
  personalSongSource,
  SongsProvider,
} from '@/entities/piece'
import { createRecordingsStore, RecordingsStoreProvider } from '@/entities/recording'
import { createTakesStore, TakesStoreProvider } from '@/entities/take'
import { allLocalesReady } from '@/shared/i18n'
import type { WatchChanges } from '@piano/ui'
import { useDuplicateSong } from './use-duplicate-song'

const said = vi.hoisted(() =>
  vi.fn<(words: string, undo: () => void, changes?: WatchChanges) => void>(),
)
vi.mock('@piano/ui', async (original) => ({
  ...(await original<typeof import('@piano/ui')>()),
  sayUndo: said,
}))

await allLocalesReady()

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

it('offers to take a copy back only until the copy itself is changed', async () => {
  const songs = composeSongs([personalSongSource(createPiecesStore())])
  const id = songs.making?.create('Silent Night', MUSIC) ?? ''
  const song = songs.item(id)
  if (!song || !isPiece(song)) throw new Error('A song can be made')
  const { result } = await renderHook(() => useDuplicateSong(song, 'Silent Night'), {
    wrapper: ({ children }) => (
      <SongsProvider repository={songs}>
        <TakesStoreProvider store={createTakesStore()}>
          <RecordingsStoreProvider store={createRecordingsStore()}>
            {children}
          </RecordingsStoreProvider>
        </TakesStoreProvider>
      </SongsProvider>
    ),
  })
  result.current?.()
  const copy = songs.items().find((each) => each.id !== id)?.id ?? ''
  const changed = vi.fn()
  said.mock.lastCall?.[2]?.(changed)
  songs.editing(id)?.saveMusic(id, { ...MUSIC, tempo: 90 })
  expect(changed).not.toHaveBeenCalled()
  songs.editing(copy)?.saveMusic(copy, { ...MUSIC, tempo: 90 })
  expect(changed).toHaveBeenCalled()
})
