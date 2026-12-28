import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ScoreCredits } from './ScoreCredits'
import { ScoreTitle } from './ScoreTitle'

const HEAD = { subtitle: 'Bagatelle in A minor', composer: 'Ludwig van Beethoven' }

it.each(['page', 'phone', 'lines'] as const)(
  'prints the subtitle with the title and never with the credits on %s',
  async (place) => {
    await render(
      <>
        <div data-testid="title">
          <ScoreTitle title="Für Elise" credits={HEAD} place={place} />
        </div>
        <div data-testid="credits">
          <ScoreCredits credits={HEAD} place={place} />
        </div>
      </>,
    )
    const said = (part: string) => document.querySelector(`[data-testid=${part}]`)?.textContent
    expect(said('title')).toBe('Für EliseBagatelle in A minor')
    expect(said('credits')).toContain('Ludwig van Beethoven')
    expect(said('credits')).not.toContain('Bagatelle')
  },
)
