import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Sheet, SheetTrigger } from './Sheet'

it('keeps the look its row gives it when it opens a panel', async () => {
  await render(
    <Sheet laptop="popover">
      <SheetTrigger className="row-look">Keys</SheetTrigger>
    </Sheet>,
  )
  await expect.element(page.getByRole('button', { name: 'Keys' })).toHaveClass('row-look')
})
