import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './primitives/tooltip'

it('closes with its menu on one Escape', async () => {
  await render(
    <TooltipProvider>
      <Popover>
        <PopoverTrigger>Tuplets</PopoverTrigger>
        <PopoverContent aria-label="Tuplets">
          <Tooltip>
            <TooltipTrigger>3</TooltipTrigger>
            <TooltipContent>Triplet</TooltipContent>
          </Tooltip>
        </PopoverContent>
      </Popover>
    </TooltipProvider>,
  )
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByText('Triplet')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Tuplets' })).toHaveFocus()
})
