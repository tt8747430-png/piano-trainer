import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  ['/src/**/*.tsx', '/packages/ui/src/**/*.tsx', '!/**/*.test.*', '!/src/pages/design-system/**'],
  { query: '?raw', import: 'default', eager: true },
)
const STARTS_PRACTICE =
  /<Button\b(?:(?!<\/Button>|<Button\b)[\s\S])*?\{t\(\s*['"`][\w:.${}]*(?:run\.retry|\.retry`|\.mistakes`|\.practise|practiseNow|startTrack|setup\.start|run\.start|place\.start|journey\.\$\{\w+\})['"`]?/g
const MAKES_NEW =
  /<ActionMenu\b(?:(?!\/>)[\s\S])*?label=\{t\('(?:[\w.]+\.)?new'\)\}(?:(?!\/>)[\s\S])*?\/>/g
const PUBLISHES =
  /<Button\b(?:(?!<\/Button>|<Button\b)[\s\S])*?\{t\('(?:original|texts)\.publish'\)/g
const OPENS_A_PAGE =
  /<Button\b(?:(?!<\/Button>|<Button\b)[\s\S])*?>\s*\{t\((?:'(?:common:)?notFound\.to\w+'|'(?:profile\.(?:start|history)\.open|homeEmpty\.explore|texts\.openEditor|recorder\.connect|searchEverything)'|'songs:found\.searchExplore'|label\b)/g

const ROW_WITH_A_PLAY_TILE = /<Row\b(?:(?!\/>)[\s\S])*?icon=\{Play\}/g

const BESIDE_A_MAIN_ONE = [
  '/src/pages/piece/ui/SongPlace.tsx',
  '/src/widgets/document/ui/QuestionBlock.tsx',
  '/src/widgets/player/ui/TrainerRunResults.tsx',
]

const filesWith = (pattern: RegExp, wrong: (part: string) => boolean = () => true) =>
  Object.entries(SOURCES)
    .filter(([, text]) => [...text.matchAll(pattern)].some(([part]) => wrong(part)))
    .map(([path]) => path)
    .sort()

it('starts practice with the yellow PlayButton everywhere', () => {
  expect(filesWith(STARTS_PRACTICE)).toEqual(BESIDE_A_MAIN_ONE)
})

it.each([
  ['New', MAKES_NEW],
  ['Publish', PUBLISHES],
])('keeps %s blue everywhere', (_, pattern) => {
  expect(filesWith(pattern, (part) => !part.includes('tone="primary"'))).toEqual([])
})

it('outlines a button that only opens another page', () => {
  expect(filesWith(OPENS_A_PAGE, (part) => !/tone="(?:outline|link)"/.test(part))).toEqual([])
})

it('gives a row that plays its pale key, never a solid tile', () => {
  expect(filesWith(ROW_WITH_A_PLAY_TILE)).toEqual([])
})
