import { RunHero } from './RunHero'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'

it('takes the focus when the results replace the run', async () => {
  await render(<RunHero accuracy={90} title="Jam in C major" />)
  await expect.element(page.getByRole('heading', { name: 'Jam in C major' })).toHaveFocus()
})
