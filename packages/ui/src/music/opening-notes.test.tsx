import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { elementIn, takeReadyPicturesFrom } from '../lib'
import { OpeningNotes } from './OpeningNotes'
import { runScore } from './run-score'

const SCORE = runScore([[{ step: 0, accidental: 0 }], [{ step: 2, accidental: 0 }]])

it('draws the notes again each time its box takes another shape', async () => {
  const box = (width: number) => (
    <div style={{ width, height: 60 }}>
      <OpeningNotes opening={SCORE} shows="bars" />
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

it('works the opening bars out after the page shows, and only for a cover near the view', async () => {
  const near = vi.fn(() => SCORE)
  const far = vi.fn(() => SCORE)
  const { rerender } = await render(<p>Songs</p>)
  const shown = rerender(
    <div style={{ width: 60 }}>
      <div style={{ height: 60 }}>
        <OpeningNotes opening={near} shows="notes" />
      </div>
      <div style={{ height: 60, marginTop: 5000 }}>
        <OpeningNotes opening={far} shows="notes" />
      </div>
    </div>,
  )
  expect(near).not.toHaveBeenCalled()
  await shown
  await expect
    .poll(() => document.querySelectorAll('[data-drawn]').length, { timeout: 2500 })
    .toBe(1)
  expect(near).toHaveBeenCalled()
  expect(far).not.toHaveBeenCalled()
})

it('shows a cover made ready before the app was built, as it is', async () => {
  const asked: string[] = []
  takeReadyPicturesFrom((facts) => {
    asked.push(facts)
    return Promise.resolve('<svg xmlns="http://www.w3.org/2000/svg" data-ready=""/>')
  })
  const score = runScore([[{ step: 4, accidental: 0 }]])
  await render(
    <div style={{ width: 60, height: 60 }}>
      <OpeningNotes opening={score} shows="notes" />
    </div>,
  )
  const address = () =>
    /url\("(.+)"\)/.exec(
      elementIn(document, '[data-slot=opening-notes]', HTMLElement)?.style.maskImage ?? '',
    )?.[1]
  await expect.poll(address, { timeout: 2500 }).toBeDefined()
  takeReadyPicturesFrom(() => Promise.resolve(undefined))
  expect(asked).toEqual([JSON.stringify(['notes', 1, score])])
  expect(await (await fetch(address() ?? '')).text()).toContain('data-ready')
})
