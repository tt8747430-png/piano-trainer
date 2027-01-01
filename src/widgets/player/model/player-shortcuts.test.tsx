import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider } from '@piano/ui/lib'
import { usePlayerShortcuts } from './use-player-shortcuts'

await allLocalesReady()

const play = vi.fn()
const close = vi.fn()
const leaveResult = vi.fn()
const nothing = () => undefined

function Player({ result }: { result: (() => void) | null }) {
  usePlayerShortcuts(
    {
      ownTempo: 90,
      shownTempo: 90,
      loop: null,
      click: false,
      setClick: nothing,
      listenAt: nothing,
      playListening: nothing,
      setLoop: nothing,
      toggleLoop: nothing,
      reachLoop: nothing,
      practice: {
        play,
        stop: nothing,
        prev: nothing,
        next: nothing,
        back: nothing,
        jumpToBeatGroup: nothing,
        state: { playing: false, beatGroup: 0 },
      },
    },
    { mode: 'wait' },
    close,
    result,
  )
  return null
}

it('plays nothing behind the result page, where Escape leaves the result', async () => {
  const { rerender } = await render(
    <ShortcutsProvider>
      <Player result={null} />
    </ShortcutsProvider>,
  )
  await userEvent.keyboard(' ')
  expect(play).toHaveBeenCalledTimes(1)
  await rerender(
    <ShortcutsProvider>
      <Player result={leaveResult} />
    </ShortcutsProvider>,
  )
  await userEvent.keyboard(' ')
  await userEvent.keyboard('{Escape}')
  expect(play).toHaveBeenCalledTimes(1)
  expect(leaveResult).toHaveBeenCalledTimes(1)
  expect(close).not.toHaveBeenCalled()
})
