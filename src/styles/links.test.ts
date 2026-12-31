import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  [
    '/src/**/*.{tsx,ts}',
    '/packages/ui/src/**/*.{tsx,ts}',
    '!/**/*.test.*',
    '!/packages/ui/src/primitives/**',
  ],
  { query: '?raw', import: 'default', eager: true },
)
const OWN_LINK = /(?:hover:underline|text-link[^'"`]*\bunderline)\b/

const KEPT = {
  'is a place name in the grey line over or under a title': [
    '/src/pages/design-system/ui/DesignSystemPage.tsx',
    '/src/pages/lesson/ui/LessonLayout.tsx',
  ],
  'is the sheet’s own Done, as large as its title': ['/packages/ui/src/Sheet.tsx'],
}

it('draws a link with Button’s link tone, or inline-link inside a sentence, never by hand', () => {
  const found = Object.entries(SOURCES).flatMap(([path, text]) =>
    OWN_LINK.test(text) ? [path] : [],
  )
  expect(found.sort()).toEqual(Object.values(KEPT).flat().sort())
})
