import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { elementIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { useFileImport } from './use-song-import'

await allLocalesReady()

function Importing() {
  const songImport = useFileImport('song', () => ({ song: undefined, open: () => undefined }))
  return (
    <>
      <button onClick={songImport.choose}>Import a song</button>
      {songImport.view}
    </>
  )
}

function Layouts() {
  const [layout, setLayout] = useState('upright')
  return (
    <>
      <button data-turn onClick={() => setLayout('sideways')}>
        Turn
      </button>
      <Importing key={layout} />
    </>
  )
}

it('keeps a pasted chart when its window closes and when the tablet turns', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Layouts }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  const chart = page.getByRole('textbox', { name: 'Chord chart' })
  const paste = async () => {
    await page.getByRole('button', { name: 'Import a song' }).click()
    await page.getByRole('button', { name: /^Paste/ }).click()
  }
  await paste()
  await chart.fill('C G Am F')
  elementIn(document, '[data-turn]', HTMLElement)?.click()
  await expect.element(chart).toHaveValue('C G Am F')
  await page
    .getByRole('button', { name: /^(Close|Cancel)$/ })
    .first()
    .click()
  await expect.poll(() => chart.elements().length).toBe(0)
  await paste()
  await expect.element(chart).toHaveValue('C G Am F')
})
