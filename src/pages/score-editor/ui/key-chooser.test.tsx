import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useState } from 'react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { useCommandCaps } from '@/features/edit-score'
import { ShortcutsHelp, useKeyChooser, useOpenShortcuts } from '@/features/shortcuts-help'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { Toaster } from '@piano/ui'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { KeyChooser } from './KeyChooser'

await allLocalesReady()

const { innerWidth, innerHeight } = window
beforeEach(() => page.viewport(1440, 900))
afterEach(async () => {
  await page.viewport(innerWidth, innerHeight)
  await i18n.changeLanguage('en')
})

const CHOOSER = <KeyChooser />

function Tools() {
  useKeyChooser(CHOOSER)
  const capsOf = useCommandCaps()
  const open = useOpenShortcuts()
  return (
    <>
      <button type="button" onClick={open}>
        {'Open'}
      </button>
      <output>{capsOf('score/tie').join('')}</output>
    </>
  )
}

function Editor() {
  const [store] = useState(() =>
    createSettingsStore({
      storage: createMemoryStorage(),
      otherTabs: new EventTarget(),
      languages: ['en'],
      finePointer: true,
    }),
  )
  return (
    <SettingsStoreProvider store={store}>
      <ShortcutsProvider mac>
        <ShortcutsHelp>
          <Tools />
        </ShortcutsHelp>
        <Toaster />
      </ShortcutsProvider>
    </SettingsStoreProvider>
  )
}

const row = (name: RegExp) => page.getByRole('button', { name })
const field = (command: string) =>
  page.getByRole('textbox', { name: `New shortcut for ${command}` })

async function openTie() {
  await page.getByRole('button', { name: 'Open' }).click()
  await page.getByRole('button', { name: 'Change shortcuts' }).click()
  await page.getByRole('searchbox').fill('tie')
  await row(/^Tie/).click()
  await expect.element(field('Tie')).toHaveFocus()
}

it('gives a command the keys pressed, shows them elsewhere, and resets them', async () => {
  await render(<Editor />)
  await openTie()
  await userEvent.keyboard('{Meta>}{j}{/Meta}')
  await expect.element(row(/^Tie ⌘ ?J$/)).toHaveFocus()
  await expect
    .element(page.getByRole('status', { includeHidden: true }).first())
    .toHaveTextContent('⌘J')
  await page.getByRole('button', { name: 'Reset all' }).click()
  await expect.element(row(/^Tie T$/)).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.element(row(/^Tie ⌘ ?J$/)).toBeVisible()
})

it('says which command has the keys, and moves them only when told to', async () => {
  await render(<Editor />)
  await openTie()
  await userEvent.keyboard('s')
  await expect.element(page.getByText('S is the shortcut for “Slur”.')).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await userEvent.keyboard('s')
  await page.getByRole('button', { name: 'Move it here' }).click()
  await expect.element(row(/^Tie S$/)).toBeVisible()
  await page.getByRole('searchbox').fill('slur')
  await expect.element(row(/^Slur None$/)).toBeVisible()
})

it('refuses keys that never reach the page, stays open for others, and closes only itself with Esc', async () => {
  await render(<Editor />)
  await openTie()
  await userEvent.keyboard('c')
  await expect
    .element(page.getByRole('alert'))
    .toHaveTextContent('C can’t be changed: Write the note A to G nearest the last one')
  await userEvent.keyboard('{Escape}')
  await expect.element(field('Tie')).not.toBeInTheDocument()
  await expect.element(row(/^Tie T$/)).toHaveFocus()
})
