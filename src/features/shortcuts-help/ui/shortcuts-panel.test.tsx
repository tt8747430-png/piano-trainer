import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { ShortcutsProvider, useShortcuts } from '@piano/ui/lib'
import '@/styles/index.css'
import { ShortcutsPanel } from './ShortcutsPanel'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

function Page() {
  useShortcuts('Score', [
    { label: 'Replay', combo: { key: ' ', shift: true }, run: () => {} },
    { label: 'Scrub', shown: ['⌘', '[', '·', '⌘', ']'] },
    { label: 'Write', shown: ['A', '–', 'G'] },
    { label: 'Slur', shown: ['⇧'], drag: 'Drag its end' },
  ])
  return <ShortcutsPanel open onOpenChange={() => {}} />
}

const rowOf = (label: string) => page.getByText(label, { exact: true }).element().parentElement

const keysOf = (label: string) => {
  const row = rowOf(label)
  return [...(row?.querySelectorAll('[data-slot=kbd-group]') ?? [])].map((group) =>
    [...group.querySelectorAll('[data-slot=kbd]')].map((key) => key.textContent),
  )
}

it('writes each combination whole, and only keys as keys', async () => {
  await i18n.changeLanguage('ru')
  await render(
    <ShortcutsProvider mac>
      <Page />
    </ShortcutsProvider>,
  )
  expect(keysOf('Replay')).toEqual([['⇧', 'Пробел']])
  expect(keysOf('Scrub')).toEqual([
    ['⌘', '['],
    ['⌘', ']'],
  ])
  expect(keysOf('Write')).toEqual([['A', 'G']])
  expect(keysOf('Slur')).toEqual([['⇧']])
  expect(rowOf('Slur')?.textContent).toBe('Slur⇧Drag its end')
})
