import '@/styles/index.css'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { viewRefs } from '@/entities/piece'
import { ShortcutsProvider } from '@piano/ui/lib'
import { ScoreLayouts } from './ScoreLayouts'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const CHOIR = { staves: [{ name: 'Soprano' }, { name: 'Bass' }], leadSheet: true }
const SIDEWAYS = [852, 393] as const
const UPRIGHT = [402, 874] as const

it.each([
  ['an upright phone with one layout open', UPRIGHT, [], 1],
  ['a sideways phone with one layout open', SIDEWAYS, [], 0],
  ['a sideways phone with two open', SIDEWAYS, viewRefs(CHOIR).slice(0, 2), 1],
] as const)('shows the row of layouts on %s', async (_, [width, height], saved, rows) => {
  await page.viewport(width, height)
  await render(
    <ShortcutsProvider>
      <ScoreLayouts
        layouts={{
          music: CHOIR,
          voices: {},
          main: 'score',
          tabs: { saved, onChange: () => undefined },
          beside: undefined,
          onBeside: () => undefined,
        }}
        format={undefined}
        sheet={() => <p>The music</p>}
      />
    </ShortcutsProvider>,
  )
  await expect.element(page.getByText('The music')).toBeVisible()
  expect(page.getByRole('navigation', { name: 'Layouts' }).elements()).toHaveLength(rows)
})
