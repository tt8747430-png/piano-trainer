import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ChordSymbol } from './ChordSymbol'
import { symbolLetters } from './symbol-letters'

const ORDINARY = ['C', 'B♭maj7', 'F♯m7♭5', 'A♭13sus4', 'C♯dim7/E']
const WITH_THE_LONGEST = [...ORDINARY, 'B♭maj7♯11/D', 'E♭m(maj7)']

it.each([
  ...ORDINARY.map((symbol) => [symbol, 38] as const),
  ...WITH_THE_LONGEST.map((symbol) => [symbol, 43] as const),
])(
  '%s is read in full in a one-beat tile %i px wide, broken only between its parts',
  async (symbol, width) => {
    const { line, raised } = symbolLetters(symbol)
    const screen = await render(
      <div
        data-testid="tile"
        className="@container overflow-hidden px-1 pt-1"
        style={{ width, height: 60 }}
      >
        <span
          className="block chord-fit leading-tight"
          style={{ '--line': line, '--raised': raised }}
        >
          <ChordSymbol symbol={symbol} className="whitespace-normal" />
        </span>
      </div>,
    )
    await document.fonts.ready
    const tile = screen.getByTestId('tile').element()
    expect([tile.scrollWidth, tile.scrollHeight]).toEqual([tile.clientWidth, tile.clientHeight])
    const texts = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT)
    const broken: string[] = []
    while (texts.nextNode()) {
      const range = document.createRange()
      range.selectNodeContents(texts.currentNode)
      const tops = new Set([...range.getClientRects()].map((line) => Math.round(line.top)))
      if (tops.size > 1) broken.push(range.toString())
    }
    expect(broken).toEqual([])
  },
)
