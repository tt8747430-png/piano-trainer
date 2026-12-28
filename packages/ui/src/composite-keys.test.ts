import { describe, expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>('/{src,packages/ui/src}/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const KEYS_FOR: Readonly<Record<string, RegExp>> = {
  radiogroup: /<RadioGroup\b/,
  listbox: /useListboxKeys\(|aria-activedescendant|suggested=/,
}

const OWN_WAY: Readonly<Record<string, string>> = {
  'packages/ui/src/music/pickers/OctaveGrid.tsx':
    'arrows move by place in four columns and only Enter chooses, since choosing closes the picker',
}

const ROLE = /role="(toolbar|radiogroup|listbox)"/g

const HAND_BUILT_TAB_ROLE = /(?<!\[)role="(tablist|tab|tabpanel)"|role: '(tablist|tab|tabpanel)'/

const pathOf = (key: string) => key.replace(/^\//, '')

describe('every hand-built composite widget', () => {
  const files = Object.entries(SOURCES).filter(
    ([path]) => !path.endsWith('.test.tsx') && !(pathOf(path) in OWN_WAY),
  )

  it('finds the widgets to check', () => {
    expect(files.filter(([, text]) => text.match(ROLE)).length).toBeGreaterThan(0)
  })

  it('builds no tab list, tab or tab panel by hand', () => {
    expect(
      files.filter(([, text]) => HAND_BUILT_TAB_ROLE.test(text)).map(([path]) => pathOf(path)),
    ).toEqual([])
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
