import { ChordFunctionTiles } from '@piano/ui/music'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson } from '@/entities/lesson'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { LessonDocument } from './LessonDocument'

await allLocalesReady()

const ASK = 'Which chord is this?'
const LESSON: Lesson = {
  ...blankLesson('x', 'Chords'),
  sections: [
    {
      heading: { en: 'First', ru: 'Первый' },
      blocks: [
        { kind: 'text', text: { en: 'Listen', ru: 'Послушайте' } },
        { kind: 'question', ask: { en: ASK, ru: 'Какой это аккорд?' }, answer: { chord: 'C' } },
      ],
    },
  ],
}

it('keeps the tools of a block off the block', async () => {
  await render(<LessonDocument initial={LESSON} locale="en" onChange={() => {}} />)
  const field = page.getByRole('textbox', { name: 'Question' })
  await field.click()
  const tools = page.getByRole('toolbar', { name: 'Question' })
  await expect.element(tools).toBeVisible()
  expect(tools.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(
    field.element().getBoundingClientRect().top,
  )
})

it('leaves the chords of a progression in their row', async () => {
  await render(
    <div className="lesson-doc">
      <div data-node-view-wrapper="">
        <ChordFunctionTiles
          label="Chords"
          chords={[
            { numeral: 'I', role: { role: 'home' } },
            { numeral: 'IV', role: { role: 'away' } },
          ]}
          onPlay={() => {}}
        />
      </div>
    </div>,
  )
  const [first, second] = page.getByRole('listitem').elements()
  expect(second?.getBoundingClientRect().top).toBe(first?.getBoundingClientRect().top)
})
