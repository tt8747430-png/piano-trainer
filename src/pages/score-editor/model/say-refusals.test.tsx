import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Toaster } from '@piano/ui'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { createRefusalSayer } from './say-refusals'

await allLocalesReady()

it('takes back what it said once the change is undone', async () => {
  await render(<Toaster />)
  const sayRefused = createRefusalSayer((refused) => `Refused: ${refused}`)
  const said = page.getByText('Refused: chords')
  sayRefused({ block: null, refused: 'chords' })
  sayRefused({ block: null, refused: 'chords' })
  await expect.element(said).toBeVisible()
  sayRefused({ block: null, refused: null })
  await expect.element(said, { timeout: 2000 }).not.toBeInTheDocument()
})
