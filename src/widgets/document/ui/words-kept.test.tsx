import { elementIn } from '@piano/ui/lib'
import { beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson, type LessonBlock } from '@/entities/lesson'
import { allLocalesReady } from '@/shared/i18n'
import { DEFAULT_STYLE } from '@/shared/lib/style'
import '@/styles/index.css'
import { LessonTextEditor } from './RichTextEditor'

await allLocalesReady()

const text = (en: string, ru: string): LessonBlock => ({ kind: 'text', text: { en, ru } })
const ONE = text('One', 'Раз')
const TWO = text('Two', 'Два')

const onChange = vi.fn<(lesson: Lesson) => void>()
beforeEach(() => onChange.mockClear())

const saved = () => onChange.mock.lastCall?.[0].sections[0]?.blocks

async function opened(...blocks: LessonBlock[]) {
  const lesson: Lesson = {
    ...blankLesson('x'),
    title: { en: 'Chords', ru: '' },
    sections: [{ heading: { en: 'First', ru: 'Первый' }, blocks }],
  }
  await render(<LessonTextEditor initial={lesson} locale="en" onChange={onChange} />)
}

function point(words: string, offset: number): readonly [Node, number] {
  const node = page.getByText(words, { exact: true }).element().firstChild
  if (!node) throw new Error(`${words} is written`)
  return [node, offset]
}

async function caret(words: string, offset: number) {
  await page.getByText(words, { exact: true }).click()
  document.getSelection()?.setPosition(...point(words, offset))
}

it('keeps the other language when typing turns a line into a list and back', async () => {
  await opened(ONE, TWO)
  await caret('One', 0)
  await userEvent.keyboard('- ')
  await expect.poll(saved).toEqual([{ kind: 'bullets', bullets: [{ en: 'One', ru: 'Раз' }] }, TWO])
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
  await expect.poll(saved).toEqual([ONE, TWO])
})

it('keeps the other language with the first half of a split line, and joins both on a merge', async () => {
  await opened(text('One two', 'Раз два'))
  await caret('One two', 4)
  await userEvent.keyboard('{Enter}')
  await expect.poll(saved).toEqual([text('One', 'Раз два'), text('two', '')])
  await userEvent.keyboard('{Backspace}')
  await expect.poll(saved).toEqual([text('One two', 'Раз два')])
})

it('joins the other language of two lines that become one', async () => {
  await opened(ONE, TWO)
  await caret('Two', 0)
  await userEvent.keyboard('{Backspace}')
  await expect.poll(saved).toEqual([text('OneTwo', 'Раз Два')])
})

it('carries the other language and the style with lines that are cut and pasted', async () => {
  const styled: LessonBlock = { ...ONE, style: { ...DEFAULT_STYLE, radius: 4 } }
  await opened(styled, TWO, text('Three', 'Три'))
  await caret('One', 0)
  document.getSelection()?.setBaseAndExtent(...point('One', 0), ...point('Two', 3))
  await userEvent.cut()
  await expect.poll(saved).toHaveLength(1)
  await caret('Three', 5)
  await userEvent.keyboard('{Enter}')
  await userEvent.paste()
  await expect.poll(saved).toEqual([text('Three', 'Три'), styled, TWO])
})

it('types in the middle of a question, and takes it back', async () => {
  await opened({ kind: 'question', ask: { en: 'Play C', ru: 'Сыграй C' }, answer: { chord: 'C' } })
  const field = page.getByRole('textbox', { name: 'Question' })
  await field.click()
  elementIn(document.body, 'textarea', HTMLTextAreaElement)?.setSelectionRange(2, 2)
  await userEvent.keyboard('xyz')
  await expect.element(field).toHaveValue('Plxyzay C')
  await userEvent.keyboard('{ControlOrMeta>}z{/ControlOrMeta}')
  await expect.element(field).not.toHaveValue('Plxyzay C')
})

it('keeps the links and bold words of a question in the other language', async () => {
  await opened({
    kind: 'question',
    ask: { en: 'Play C', ru: 'Сыграй **до**' },
    answer: { chord: 'C' },
  })
  await page.getByRole('textbox', { name: 'Question' }).fill('Play the C')
  await expect
    .poll(saved)
    .toEqual([
      { kind: 'question', ask: { en: 'Play the C', ru: 'Сыграй **до**' }, answer: { chord: 'C' } },
    ])
})
