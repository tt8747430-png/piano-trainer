import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider } from '@piano/ui/lib'
import { usePlayerShortcuts } from './use-player-shortcuts'

await allLocalesReady()

const play = vi.fn()
const setTempo = vi.fn()
const loop = vi.fn()
const close = vi.fn()
const leaveResult = vi.fn()
const nothing = () => undefined

function Player({
  result,
  playsOnly,
  mode = 'wait',
}: {
  result: (() => void) | null
  playsOnly?: boolean
  mode?: 'wait' | 'listen'
}) {
  usePlayerShortcuts(
    {
      ownTempo: 90,
      shownTempo: 90,
      loop: null,
      click: false,
      setClick: nothing,
      setTempo,
      playListening: nothing,
      setLoop: nothing,
      toggleLoop: loop,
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
    { mode },
    close,
    result,
    playsOnly,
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

it('plays and leaves, and sets no loop, where the music is only heard', async () => {
  play.mockClear()
  await render(
    <ShortcutsProvider>
      <Player result={null} playsOnly />
    </ShortcutsProvider>,
  )
  await userEvent.keyboard('r')
  await userEvent.keyboard(' ')
  expect(loop).not.toHaveBeenCalled()
  expect(play).toHaveBeenCalledTimes(1)
})

it('changes the speed with the arrows, and leaves the practice mode as it was', async () => {
  await render(
    <ShortcutsProvider>
      <Player result={null} mode="listen" />
    </ShortcutsProvider>,
  )
  await userEvent.keyboard('{ArrowDown}')
  expect(setTempo).toHaveBeenCalledExactlyOnceWith(86)
})
