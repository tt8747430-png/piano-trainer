import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { StatusMessage } from './StatusMessage'

await allLocalesReady()

function Songs() {
  const [found, setFound] = useState(false)
  return found ? (
    <p>Minuet</p>
  ) : (
    <StatusMessage
      kind="no-match"
      title="Nothing found"
      action={<Button onClick={() => setFound(true)}>Clear search</Button>}
    />
  )
}

function Failing() {
  const [again, setAgain] = useState(false)
  return <StatusMessage kind={again ? 'loading' : 'failed'} onRetry={() => setAgain(true)} />
}

const focused = () => document.activeElement?.textContent

it.each([
  ['its own button', <Songs />, 'Clear search'],
  ['trying again', <Failing />, 'Try again'],
])('gives the focus to the page’s title when it goes by %s', async (_, message, button) => {
  await render(
    <main>
      <h1 tabIndex={-1}>Songs</h1>
      {message}
    </main>,
  )
  await page.getByRole('button', { name: button }).click()
  await expect.poll(focused).toBe('Songs')
})

it('keeps the focus in the window it stood in', async () => {
  await render(
    <main>
      <h1 tabIndex={-1}>Playlist</h1>
      <Dialog open onOpenChange={() => undefined} title="Add songs">
        <Songs />
      </Dialog>
    </main>,
  )
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect.element(page.getByText('Minuet')).toBeVisible()
  await expect
    .poll(() => page.getByRole('dialog').element().contains(document.activeElement))
    .toBe(true)
})
