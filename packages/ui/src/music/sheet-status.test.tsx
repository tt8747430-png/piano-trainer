import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { ScorePaper } from './ScorePaper'
import { ScoreView } from './ScoreView'
import { runScore } from './run-score'

const SCORE = runScore([[{ step: 0, accidental: 0 }], [{ step: 2, accidental: 0 }]])

const statuses = () => [...document.querySelectorAll('[role=status]')]

const waiting = 'Loading the score'

it('says once that a sheet is being engraved, however many systems wait', async () => {
  await render(
    <ScorePaper form="panorama">
      {[1, 2, 3, 4].map((system) => (
        <ScoreView key={system} score={SCORE} draw="now" />
      ))}
    </ScorePaper>,
  )
  expect(statuses().map((each) => each.textContent)).toEqual([waiting])
  await expect
    .poll(() => document.querySelectorAll('[data-slot=score]:has(svg)').length, { timeout: 6000 })
    .toBe(4)
  await expect.poll(() => statuses().map((each) => each.textContent)).toEqual([''])
})

it('says it for a score that stands alone', async () => {
  await render(<ScoreView score={runScore([[{ step: 4, accidental: 0 }]])} draw="now" />)
  expect(statuses().map((each) => each.textContent)).toEqual([waiting])
})

it('says nothing about systems further down that nobody has reached', async () => {
  await render(
    <div style={{ paddingTop: 9000 }}>
      <ScoreView score={SCORE} />
    </div>,
  )
  expect(statuses().map((each) => each.textContent)).toEqual([''])
})
