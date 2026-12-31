import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  ['/src/**/*.{tsx,ts}', '/packages/ui/src/**/*.{tsx,ts}', '!/**/*.test.*'],
  { query: '?raw', import: 'default', eager: true },
)
const OWN_HEIGHT =
  /(?<=text-(?:xs|sm|base|lg|[2-5]?xl|\[[^\s\]]+\])\/)(?!tight\b|none\b|reading\b)[^\s'"`]+|\bleading-(?!tight\b|none\b|reading\b)[^\s'"`]+/g

const KEPT = {
  'is as tall as the mark it stands on': {
    '/packages/ui/src/music/SongChordList.tsx': 'leading-6',
    '/src/pages/chords/ui/ChordStaff.tsx': 'leading-6',
    '/src/pages/voicing/ui/VoicingPage.tsx': 'leading-4',
    '/src/widgets/player-setup/ui/recordings/Waveform.tsx': 'leading-7',
  },
  'is printed on the score’s page, at the page’s scale': {
    '/packages/ui/src/music/ScoreText.tsx':
      '[1.1] [1.1] [1.1] [1.1] [1.4] leading-6 [1.385] [1.33] [normal] [22px]',
  },
}

it('sets lines at their size’s own height, tight, none or reading', () => {
  const found = Object.entries(SOURCES).flatMap(([path, text]) => {
    const own = [...text.matchAll(OWN_HEIGHT)].map(([height]) => height)
    return own.length === 0 ? [] : [[path, own.join(' ')] as const]
  })
  expect(Object.fromEntries(found)).toEqual(Object.assign({}, ...Object.values(KEPT)))
})
