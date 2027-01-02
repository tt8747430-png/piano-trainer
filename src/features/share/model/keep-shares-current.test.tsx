import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import {
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import type { GroupsPort, SharedPlaylist } from '@/shared/api/groups'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import '@/styles/index.css'
import { SharePlaylistSheet } from '../ui/SharePlaylistSheet'
import { useGroupsData } from './use-groups-data'
import { useKeepSharesCurrent } from './use-keep-shares-current'

await allLocalesReady()

const SETTLED_MS = 2000
const CLASS = {
  id: 'class',
  name: 'Piano class',
  picture: 'piano',
  paint: 'sky',
  mine: true,
  inviteCode: 'x',
  inviteOpen: false,
  members: 2,
}
const LOOK = { picture: 'piano', paint: 'sky' } as const
const HYMNS = { id: 'folder-1', kind: 'songs', look: LOOK, parent: null, items: [] } as const

const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

function groupsServer() {
  const shared = new Map<string, SharedPlaylist>()
  const put = (name: string) =>
    shared.set('class', {
      ...LOOK,
      id: 'shared',
      groupId: 'class',
      playlistKey: HYMNS.id,
      name,
      songs: [],
      canEdit: false,
      mine: true,
      ownerName: 'Clara',
      updatedAt: '',
    })
  put('Hymns')
  const ok = { ok: true, value: undefined } as const
  const port: Partial<GroupsPort> = {
    groups: () => Promise.resolve({ ok: true, value: [CLASS] }),
    shared: () => Promise.resolve({ ok: true, value: [...shared.values()] }),
    share: (_, { name }) => {
      put(name)
      return Promise.resolve(ok)
    },
    unshare: () => {
      shared.clear()
      return Promise.resolve(ok)
    },
  }
  return { port, shared, names: () => [...shared.values()].map(({ name }) => name) }
}

function Kept() {
  const { data, reload } = useGroupsData()
  useKeepSharesCurrent(data, reload)
  return <p>{data.kind}</p>
}

async function kept(port: Partial<GroupsPort>, children?: ReactNode) {
  const library = createLibraryStore(saving())
  const named = (name: string) => library.setState({ collections: [{ ...HYMNS, name }] })
  named('Hymns')
  const pieces = createPiecesStore(saving())
  await render(
    <PiecesStoreProvider store={pieces}>
      <SongsProvider repository={composeSongs([personalSongSource(pieces)])}>
        <LibraryStoreProvider store={library}>
          <SignedIn>
            <NoGroups answers={port}>
              <Kept />
              {children}
            </NoGroups>
          </SignedIn>
        </LibraryStoreProvider>
      </SongsProvider>
    </PiecesStoreProvider>,
  )
  await expect.element(page.getByText('ready')).toBeInTheDocument()
  return { named }
}

const settled = () => new Promise((resolve) => setTimeout(resolve, SETTLED_MS))

it('sends a renamed playlist to the group it is shared with', async () => {
  const { port, names } = groupsServer()
  const { named } = await kept(port)
  named('Psalms')
  await expect.poll(names, { timeout: 4000 }).toEqual(['Psalms'])
})

it('does not share again what another device stopped sharing meanwhile', async () => {
  const { port, shared, names } = groupsServer()
  const { named } = await kept(port)
  shared.clear()
  named('Psalms')
  await settled()
  expect(names()).toEqual([])
})

it('leaves a playlist unshared that is unshared while its change is on its way', async () => {
  const { port, names } = groupsServer()
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const share = vi.fn<GroupsPort['share']>(async (...asked) => {
    await arrived
    return port.share?.(...asked) ?? { ok: false, reason: 'failed' }
  })
  const { named } = await kept(
    { ...port, share },
    <SharePlaylistSheet
      open
      onOpenChange={() => undefined}
      playlist={{ ...LOOK, playlistKey: HYMNS.id, name: 'Psalms', songs: [], complete: true }}
    />,
  )
  named('Psalms')
  await expect.poll(() => share.mock.calls.length, { timeout: 4000 }).toBe(1)
  await page.getByRole('checkbox', { name: 'Piano class' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await new Promise((resolve) => setTimeout(resolve, 100))
  arrive()
  await settled()
  expect(names()).toEqual([])
})
