import { Music, Plus } from 'lucide-react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SpeedDial, SpeedDialAction } from './FloatingActions'
import { toast } from './primitives/toast'
import { Toaster } from './Toaster'

await allLocalesReady()

it('clears the message that would lie over its actions', async () => {
  await render(
    <>
      <div className="fixed right-4 bottom-4">
        <SpeedDial label="New" icon={Plus} main>
          <SpeedDialAction label="New song" icon={Music} onClick={() => undefined} />
        </SpeedDial>
      </div>
      <Toaster />
    </>,
  )
  toast.add({ title: 'Moved to Evening: 2' })
  const message = page.getByText('Moved to Evening: 2').first()
  await expect.element(message).toBeVisible()
  await page.getByRole('button', { name: 'New', exact: true }).click()
  await expect.element(message, { timeout: 1500 }).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'New song' })).toBeVisible()
})
