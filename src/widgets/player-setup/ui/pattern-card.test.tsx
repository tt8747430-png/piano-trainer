import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogPatternSource,
  composePatterns,
  figureBook,
  PatternsProvider,
  type AccompanimentChoice,
} from '@/entities/pattern'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PatternCard } from './PatternCard'
import { SetupContext } from './setup-context'

await allLocalesReady()

const patterns = composePatterns([catalogPatternSource])
const [lh = null] = figureBook().lh.ids
const [rh = null] = figureBook().rh.ids
const fit = { tune: true, key: true, simpleTime: true, methodCodes: true }

function Setup() {
  const [figures, setFigures] = useState<AccompanimentChoice>({
    pattern: 'chart',
    lh,
    rh,
    inversion: null,
    nearest: false,
  })
  return (
    <PatternsProvider repository={patterns}>
      <SetupContext
        value={{
          figures,
          fit,
          openPage: () => undefined,
          onFigures: (change) =>
            setFigures({
              ...figures,
              ...('lh' in change ? { lh: change.lh ?? null } : {}),
              ...('rh' in change ? { rh: change.rh ?? null } : {}),
            }),
        }}
      >
        <PatternCard />
      </SetupContext>
    </PatternsProvider>
  )
}

it.each([
  ['Left hand: back to the pattern’s own', /^Left hand: /],
  ['Back to the pattern', /^Pattern: /],
])('keeps the focus on the row that “%s” changed', async (reset, row) => {
  await render(<Setup />)
  const button = page.getByRole('button', { name: reset, exact: true })
  button.element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(button).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: row })).toHaveFocus()
})
