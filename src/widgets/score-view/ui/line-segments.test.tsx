import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import type { LyricLine } from '../model/lyric-lines'
import { LineSegments } from './LineSegments'

const lineOf = (...sung: readonly (readonly [text: string, goesOn: boolean])[]): LyricLine => ({
  section: 0,
  bars: [0],
  from: 0,
  to: 0,
  segments: sung.map(([text, goesOn], chord) => ({
    chord,
    from: 0,
    to: 0,
    verses: [{ text, goesOn }],
  })),
  words: [],
  sung: true,
})

it.each([
  { word: 'whole where its syllables touch', chord: 8, end: 'zing', hyphen: false },
  { word: 'with a hyphen where a wide chord parts it', chord: 120, end: 'zing', hyphen: true },
  { word: 'with a hyphen where the line ends inside it', chord: 8, end: '', hyphen: true },
])('writes a word $word', async ({ chord, end, hyphen }) => {
  const line = end ? lineOf(['Ama', true], [end, false]) : lineOf(['Ama', true])
  const screen = await render(
    <LineSegments
      line={line}
      chord={() => <span style={{ width: chord, height: 10, display: 'block' }} />}
    />,
  )
  const drawn = screen.getByText('-', { exact: true })
  if (hyphen) await expect.element(drawn).toBeVisible()
  else await expect.element(drawn).not.toBeVisible()
})
