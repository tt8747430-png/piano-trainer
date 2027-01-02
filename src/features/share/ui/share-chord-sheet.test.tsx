import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import {
  createPiecesStore,
  PiecesStoreProvider,
  usePieces,
  type OnlineLink,
} from '@/entities/piece'
import type { ChordSharePort } from '@/shared/api/chord-share'
import { allLocalesReady } from '@/shared/i18n'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { ChordShareProvider } from '@/shared/lib/chord-share'
import '@/styles/index.css'
import { ShareChordSheet } from './ShareChordSheet'

const OFFLINE = { ok: false, reason: 'offline' } as const
const ONLINE: OnlineLink = {
  id: '00000000-0000-4000-8000-000000000001',
  canEdit: false,
  mine: true,
  revision: 1,
  unsent: false,
}

const PORT: Omit<ChordSharePort, 'setAccess'> = {
  share: () => Promise.resolve(OFFLINE),
  read: () => Promise.resolve(OFFLINE),
  write: () => Promise.resolve(OFFLINE),
  open: () => ({ sendPlaying: () => undefined, close: () => undefined }),
}

async function opened(setAccess: ChordSharePort['setAccess']) {
  await allLocalesReady()
  const store = createPiecesStore()
  store.setState(({ chordTracks }) => ({
    chordTracks: { ...chordTracks, links: { waltz: ONLINE } },
  }))
  const Shown = () => {
    const online = usePieces((state) => state.chordTracks.links['waltz'] ?? null)
    return (
      <ShareChordSheet
        open
        onOpenChange={() => undefined}
        sheet={{ id: 'waltz', name: 'Waltz', online }}
      />
    )
  }
  await render(
    <SignedIn>
      <ChordShareProvider share={{ ...PORT, setAccess }}>
        <PiecesStoreProvider store={store}>
          <Shown />
        </PiecesStoreProvider>
      </ChordShareProvider>
    </SignedIn>,
  )
}

const access = (name: string) => page.getByRole('radio', { name })

it('shows the access people really have after a change that did not go through', async () => {
  await opened(() => Promise.resolve(OFFLINE))
  await access('Can edit').click()
  await expect.element(page.getByText('You’re offline. Connect to share.')).toBeVisible()
  await expect.element(access('View only')).toBeChecked()
})

it('sends two quick changes of the access one after the other, and shows the last', async () => {
  const sent: boolean[] = []
  const answers: (() => void)[] = []
  await opened((_, canEdit) => {
    sent.push(canEdit)
    return new Promise((resolve) => {
      answers.push(() => resolve({ ok: true, value: undefined }))
    })
  })
  await access('Can edit').click()
  await access('View only').click()
  expect(sent).toEqual([true])
  answers[0]?.()
  await expect.poll(() => sent).toEqual([true, false])
  await expect.element(access('View only')).toBeChecked()
  answers[1]?.()
  await expect.element(access('View only')).toBeChecked()
})
