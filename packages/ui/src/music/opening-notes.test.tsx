import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { elementIn } from '../lib'
import { OpeningNotes } from './OpeningNotes'
import { runScore } from './run-score'

const SCORE = runScore([[{ step: 0, accidental: 0 }], [{ step: 2, accidental: 0 }]])

it('draws the notes again each time its box takes another shape', async () => {
  const box = (width: number) => (
    <div style={{ width, height: 60 }}>
      <OpeningNotes score={SCORE} shows="bars" />
    </div>
  )
  const picture = () =>
    elementIn(document, '[data-slot=opening-notes]', HTMLElement)?.style.maskImage ?? ''
  const pictures = new Set<string>()
  const { rerender } = await render(box(200))
  for (const width of [200, 320, 440]) {
    await rerender(box(width))
    await expect
      .poll(() => picture() !== '' && !pictures.has(picture()), { timeout: 2500 })
      .toBe(true)
    pictures.add(picture())
  }
})
