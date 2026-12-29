import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider, useShortcuts } from '@piano/ui/lib'
import { AnnotateBar } from './AnnotateBar'

await allLocalesReady()

const nothing = () => undefined

function Player({ onLeave }: { onLeave: () => void }) {
  const [annotating, setAnnotating] = useState(false)
  useShortcuts('Player', [{ label: 'Close', combo: { key: 'Escape' }, run: onLeave }])
  return annotating ? (
    <AnnotateBar
      at={0}
      onNote
      staves={[]}
      staff="treble"
      onStaff={nothing}
      onMark={nothing}
      marked={false}
      onClear={nothing}
      onDone={() => setAnnotating(false)}
    />
  ) : (
    <button onClick={() => setAnnotating(true)}>Annotate</button>
  )
}

it('ends annotating with Escape and stays in the player, an open choice closing first', async () => {
  const onLeave = vi.fn()
  await render(
    <ShortcutsProvider>
      <Player onLeave={onLeave} />
    </ShortcutsProvider>,
  )
  await page.getByRole('button', { name: 'Annotate' }).click()
  await page.getByRole('button', { name: 'Fingering' }).click()
  await expect.element(page.getByRole('button', { name: '3' })).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('button', { name: '3' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Fingering' })).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('button', { name: 'Annotate' })).toBeVisible()
  expect(onLeave).not.toHaveBeenCalled()
})
