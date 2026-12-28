import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ScoreHead } from './ScoreHead'

const HEAD = { subtitle: 'Bagatelle in A minor', composer: 'Ludwig van Beethoven' }

it.each(['page', 'phone', 'lines'] as const)(
  'prints the subtitle right under the title and once on %s',
  async (place) => {
    await render(
      <div data-testid="head">
        <ScoreHead title="Für Elise" credits={HEAD} place={place} />
      </div>,
    )
    const said = document.querySelector('[data-testid=head]')?.textContent
    expect(said).toMatch(/^Für EliseBagatelle in A minor/)
    expect(said?.split('Bagatelle')).toHaveLength(2)
    expect(said).toContain('Ludwig van Beethoven')
  },
)
