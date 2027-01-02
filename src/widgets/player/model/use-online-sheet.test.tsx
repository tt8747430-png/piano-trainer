import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createPiecesStore, PiecesStoreProvider } from '@/entities/piece'
import { openLink } from '@/features/share'
import type { ChordSharePort, OnlineSheet } from '@/shared/api/chord-share'
import { createMemoryStorage } from '@/shared/lib'
import { ChordShareProvider } from '@/shared/lib/chord-share'
import { useOnlineSheet } from './use-online-sheet'

const LINK = '00000000-0000-4000-8000-000000000001'

it('takes what was changed while the connection was lost as soon as the sheet is joined again', async () => {
  let online: OnlineSheet = {
    name: 'Waltz',
    body: 'C 4/4; verse: C | G',
    style: 'pop',
    tempo: 90,
    canEdit: true,
    revision: 1,
    mine: false,
  }
  let joined: () => void = () => undefined
  const port: ChordSharePort = {
    share: () => Promise.resolve({ ok: true, value: LINK }),
    setAccess: () => Promise.resolve({ ok: true, value: undefined }),
    read: () => Promise.resolve({ ok: true, value: online }),
    write: () => Promise.resolve({ ok: true, value: online.revision }),
    open: (_, { onJoined }) => {
      joined = onJoined
      return { sendPlaying: () => undefined, close: () => undefined }
    },
  }
  const store = createPiecesStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const opened = await openLink(port, store, LINK)
  const id = opened.ok && opened.value.as === 'sheet' ? opened.value.id : ''
  const lines = () => store.getState().songs.find((song) => song.id === id)?.lines
  await renderHook(() => useOnlineSheet(id, null, null), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <PiecesStoreProvider store={store}>
        <ChordShareProvider share={port}>{children}</ChordShareProvider>
      </PiecesStoreProvider>
    ),
  })
  joined()
  await expect.poll(lines).toEqual(['{verse} C G'])
  online = { ...online, body: 'C 4/4; verse: C | D', revision: 2 }
  joined()
  await expect.poll(lines).toEqual(['{verse} C D'])
})
