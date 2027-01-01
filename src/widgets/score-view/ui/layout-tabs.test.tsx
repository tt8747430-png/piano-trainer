import '@/styles/index.css'
import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { LayoutRef } from '@/entities/piece'
import { ShortcutsProvider } from '@piano/ui/lib'
import { LayoutTabs } from './LayoutTabs'

const CHOIR = {
  staves: ['Soprano', 'Alto', 'Tenor', 'Bass'].map((name) => ({ name })),
  leadSheet: true,
}

function Tabs({ roomBeside }: { roomBeside: boolean }) {
  const [shown, setShown] = useState<LayoutRef>('score')
  const [beside, setBeside] = useState<LayoutRef>()
  const [saved, setSaved] = useState<readonly string[]>([])
  return (
    <>
      <LayoutTabs
        music={CHOIR}
        voices={{}}
        shown={shown}
        tabs={{
          saved,
          onChange: (open, next) => {
            setSaved(open)
            setShown(next)
          },
        }}
        roomBeside={roomBeside}
        beside={beside}
        onBeside={setBeside}
      />
      <output>{beside}</output>
    </>
  )
}

const tabs = () => [...document.querySelectorAll('nav a')].map((tab) => tab.textContent)
const chosen = () => document.querySelector('[aria-current="page"]')?.textContent

const drawn = (roomBeside: boolean) =>
  render(
    <ShortcutsProvider>
      <Tabs roomBeside={roomBeside} />
    </ShortcutsProvider>,
  )

async function opened(...names: readonly string[]) {
  await drawn(true)
  for (const name of names) {
    await page.getByRole('button', { name: 'Open a layout' }).click()
    await page.getByRole('menuitem', { name, exact: true }).click()
    await expect.poll(chosen).toBe(name)
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  }
}

it('starts with the full score, opens a layout in a tab and steps through the tabs with the keys', async () => {
  await opened('Soprano', 'Bass')
  expect(tabs()).toEqual(['Full score', 'Soprano', 'Bass'])
  await userEvent.keyboard('{Alt>}{BracketRight}{/Alt}')
  await expect.poll(chosen).toBe('Full score')
  await userEvent.keyboard('{Alt>}{BracketLeft}{/Alt}')
  await expect.poll(chosen).toBe('Bass')
  const tab = document.querySelector('[aria-current="page"]')?.getBoundingClientRect()
  expect(tab?.right).toBeLessThanOrEqual(window.innerWidth)
})

it('closes the shown tab onto its neighbour, and never the last one', async () => {
  await opened('Soprano')
  await page.getByRole('button', { name: 'Close Soprano' }).click()
  await expect.poll(chosen).toBe('Full score')
  expect(tabs()).toEqual(['Full score'])
  expect(page.getByRole('button', { name: /^Close/ }).elements()).toHaveLength(0)
})

it('shows and closes a tab with Enter, and leaves the links beside the tabs alone', async () => {
  await opened('Soprano', 'Bass')
  const press = async (name: string, role: 'link' | 'button') => {
    page.getByRole(role, { name, exact: true }).element().focus()
    await userEvent.keyboard('{Enter}')
  }
  await press('Soprano', 'link')
  await expect.poll(chosen).toBe('Soprano')
  await press('Close Soprano', 'button')
  await expect.poll(tabs).toEqual(['Full score', 'Bass'])
  const followed = vi.fn((event: Event) => event.defaultPrevented)
  window.addEventListener('click', followed, { once: true })
  await render(<a href="#elsewhere">Elsewhere</a>)
  await press('Elsewhere', 'link')
  expect(followed).toHaveReturnedWith(false)
})

it('says why a second layout cannot open where there is no room for it', async () => {
  await page.viewport(1280, 800)
  await drawn(false)
  await page.getByRole('button', { name: 'More for this tab' }).click()
  const item = page.getByRole('menuitem', { name: /^Open beside/ })
  await expect.element(item).toHaveAttribute('aria-disabled', 'true')
  await expect
    .poll(() => item.element().textContent)
    .toContain('Close a panel or widen the window to make room.')
})
