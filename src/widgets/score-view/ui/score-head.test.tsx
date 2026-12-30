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

it('keeps a short credit on one line beside a long one', async () => {
  const lyricist = 'John Newton'
  const composer = 'New Britain (a very old American folk tune)'
  await render(
    <div style={{ width: 340 }}>
      <ScoreHead title="Amazing Grace" credits={{ lyricist, composer }} place="phone" />
    </div>,
  )
  await document.fonts.ready
  const lines = (name: string) => {
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      if (!texts.currentNode.textContent?.includes(name)) continue
      const range = document.createRange()
      range.selectNodeContents(texts.currentNode)
      return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size
    }
    return 0
  }
  expect(lines(lyricist)).toBe(1)
  expect(lines(composer)).toBe(2)
})
