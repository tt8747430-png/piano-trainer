import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  [
    '/src/**/*.{tsx,ts}',
    '/packages/ui/src/**/*.{tsx,ts}',
    '!/**/*.test.*',
    '!/**/content/**',
    '!/packages/ui/src/primitives/**',
  ],
  { query: '?raw', import: 'default', eager: true },
)
const OWN_LOOK =
  /(?<!not-)(?:data-checked|data-chosen|data-active|data-selected|aria-pressed|aria-selected|aria-checked|aria-\[current=\w+\]|chosen)(?:\/\w+)?:(?:bg|ring|border|shadow)-[^\s'"`]+/g

const KEPT = {
  'rings a colour or a small picture, whose own fill has to stay as it is, or lets its whole row carry the look':
    {
      '/packages/ui/src/Choice.tsx':
        'data-checked:ring-2 data-checked:ring-foreground data-checked:bg-transparent',
      '/src/pages/settings/ui/GeneralChoices.tsx':
        'data-checked/screen:ring-2 data-checked/screen:ring-foreground',
    },
  'is playing, not chosen': {
    '/src/features/playback/ui/WrittenMusic.tsx': 'aria-pressed:bg-play',
  },
}

it('draws what is chosen with chosen-look, chosen-row or chosen-picture, never by hand', () => {
  const found = Object.entries(SOURCES).flatMap(([path, text]) => {
    const own = [...text.matchAll(OWN_LOOK)].map(([look]) => look)
    return own.length === 0 ? [] : [[path, own.join(' ')] as const]
  })
  expect(Object.fromEntries(found)).toEqual(Object.assign({}, ...Object.values(KEPT)))
})

it('fills no drawn shape with the solid blue of a main act, except in a picture', () => {
  const blue = Object.keys(SOURCES).filter((path) => /fill-primary(?!\/)/.test(SOURCES[path] ?? ''))
  expect(blue).toEqual(['/packages/ui/src/music/PagePictures.tsx'])
})
