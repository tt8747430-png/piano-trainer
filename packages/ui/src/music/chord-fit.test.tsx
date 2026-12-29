import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ChordSymbol } from './ChordSymbol'
import { symbolLetters } from './symbol-letters'

const ONE_BEAT = { width: 43, height: 60 }

it.each(['C', 'F♯m7♭5', 'B♭maj7♯11/D', 'E♭m(maj7)', 'A♭13sus4', 'C♯dim7/E'])(
  '%s is read in full in a tile of one beat',
  async (symbol) => {
    const { line, raised } = symbolLetters(symbol)
    const screen = await render(
      <div data-testid="tile" className="@container overflow-hidden px-1 pt-1" style={ONE_BEAT}>
        <span
          className="block chord-fit leading-tight"
          style={{ '--line': line, '--raised': raised }}
        >
          <ChordSymbol symbol={symbol} className="whitespace-normal" />
        </span>
      </div>,
    )
    const tile = screen.getByTestId('tile').element()
    expect([tile.scrollWidth, tile.scrollHeight]).toEqual([tile.clientWidth, tile.clientHeight])
  },
)
