import '@/styles/index.css'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { PlayerBar } from '../music/PlayerBar'
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog'
import { STATUS_BAR_HOOK } from './dom-hooks'

const ground = () => STATUS_BAR_HOOK.read(document.documentElement)

function Player({ viewOpen }: { viewOpen: boolean }) {
  return (
    <>
      <PlayerBar label="Song" form="phone" />
      <Dialog open={viewOpen}>
        <DialogContent fillsScreen>
          <DialogTitle>History</DialogTitle>
        </DialogContent>
      </Dialog>
    </>
  )
}

test('the status bar takes the colour of what is under it: the player bar, then a page over it', async () => {
  const screen = await render(<Player viewOpen={false} />)
  expect(ground()).toBe('bar')
  await screen.rerender(<Player viewOpen />)
  expect(ground()).toBe('page')
  await screen.rerender(<Player viewOpen={false} />)
  await expect.poll(ground).toBe('bar')
  await screen.unmount()
  expect(ground()).toBeNull()
})
