import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { LayoutRef } from '@/entities/piece'
import { ShortcutsProvider } from '@/shared/lib/shortcuts'
import { LayoutTabs } from './LayoutTabs'

const CHOIR = {
  staves: ['Soprano', 'Alto', 'Tenor', 'Bass'].map((name) => ({ name })),
  leadSheet: true,
}

function Tabs() {
  const [shown, setShown] = useState<LayoutRef>('score')
  const [beside, setBeside] = useState<LayoutRef>()
  return (
    <>
      <LayoutTabs
        music={CHOIR}
        voices={{}}
        shown={shown}
        onShow={setShown}
        beside={beside}
        onBeside={setBeside}
      />
      <output>{beside}</output>
    </>
  )
}

const chosen = () => document.querySelector('[aria-current="page"]')?.textContent

it('opens each layout from its tab, and the next and previous one from the keys', async () => {
  await render(
    <ShortcutsProvider>
      <Tabs />
    </ShortcutsProvider>,
  )
  expect(chosen()).toBe('Full score')
  await page.getByRole('link', { name: 'Closed score' }).click()
  expect(chosen()).toBe('Closed score')
  await userEvent.keyboard('{Alt>}{BracketRight}{/Alt}')
  await expect.poll(chosen).toBe('Soprano')
  await userEvent.keyboard(
    '{Alt>}{BracketLeft}{/Alt}{Alt>}{BracketLeft}{/Alt}{Alt>}{BracketLeft}{/Alt}',
  )
  await expect.poll(chosen).toBe('Bass')
  const tab = document.querySelector('[aria-current="page"]')?.getBoundingClientRect()
  expect(tab?.right).toBeLessThanOrEqual(window.innerWidth)
})
