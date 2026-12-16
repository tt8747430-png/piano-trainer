import { describe, expect, it } from 'vitest'

// One rule on every file: a hand-built tab list, radio group or listbox takes its keys from the
// shared implementation, which the browser tests hold to the WAI-ARIA patterns. A widget built
// another way is named below with its reason. A toolbar is never hand-built: it is the kit's
// Toolbar, on Base UI's, whose markup carries the role itself.

const SOURCES = import.meta.glob<string>('/src/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const KEYS_FOR: Readonly<Record<string, RegExp>> = {
  tablist: /useTabList\(/,
  radiogroup: /<RadioGroup\b/,
  listbox: /useListboxKeys\(|aria-activedescendant|suggested=/,
}

const OWN_WAY: Readonly<Record<string, string>> = {
  'src/shared/ui/pickers/OctaveGrid.tsx':
    'arrows move by place in four columns and only Enter chooses, since choosing closes the picker',
}

const ROLE = /role="(tablist|toolbar|radiogroup|listbox)"/g

const pathOf = (key: string) => key.replace(/^\//, '')

describe('every hand-built composite widget', () => {
  const files = Object.entries(SOURCES).filter(
    ([path]) => !path.endsWith('.test.tsx') && !(pathOf(path) in OWN_WAY),
  )

  it('finds the widgets to check', () => {
    expect(files.filter(([, text]) => text.match(ROLE)).length).toBeGreaterThan(10)
  })

  for (const [path, text] of files) {
    const roles = [...new Set([...text.matchAll(ROLE)].map((match) => match[1] ?? ''))]
    for (const role of roles)
      if (role === 'toolbar')
        it(`${pathOf(path)}: builds no toolbar by hand`, () => {
          expect(role, 'use the kit Toolbar and ToolbarItem').not.toBe('toolbar')
        })
      else
        it(`${pathOf(path)}: its ${role} takes the shared keys`, () => {
          expect(KEYS_FOR[role]?.test(text)).toBe(true)
        })
  }
})
