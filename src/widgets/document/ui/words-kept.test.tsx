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

const written = () => onChange.mock.lastCall?.[0]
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

const STYLE = { ...DEFAULT_STYLE, radius: 4 } as const

it.each([
  ['- ', { kind: 'bullets', bullets: [{ en: 'One', ru: 'Раз' }], style: STYLE }],
  ['### ', { kind: 'subheading', text: { en: 'One', ru: 'Раз' }, style: STYLE }],
])('keeps the style of a line that typing %s turns into another kind', async (typed, block) => {
  await opened({ ...ONE, style: STYLE }, TWO)
  await caret('One', 0)
  await userEvent.keyboard(typed)
  await expect.poll(saved).toEqual([block, TWO])
})

const press = (keys: string) => userEvent.keyboard(keys)

function paste(data: Readonly<Record<string, string>>) {
  const clipboardData = new DataTransfer()
  for (const [type, value] of Object.entries(data)) clipboardData.setData(type, value)
  const at = document.getSelection()?.focusNode
  const box = at instanceof Element ? at : at?.parentElement
  box?.dispatchEvent(
    new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }),
  )
}

it('never joins the first heading to the summary, from either side', async () => {
  await opened(ONE)
  await caret('First', 0)
  await press('{Backspace}Sum')
  await press('{Delete}')
  await press('!')
  await expect.poll(() => written()?.summary.en).toBe('Sum!')
  expect(written()?.sections[0]?.heading).toEqual({ en: 'First', ru: 'Первый' })
})

it('writes a new title when everything is selected and typed over', async () => {
  await opened(ONE)
  await caret('One', 1)
  await press('{ControlOrMeta>}a{/ControlOrMeta}New')
  await expect.poll(() => written()?.title.en).toBe('New')
  expect(written()?.summary.en).toBe('')
  expect(written()?.sections).toEqual([])
})

it('pastes lines into the title as one line', async () => {
  await opened(ONE)
  await caret('Chords', 6)
  paste({ 'text/plain': ' in\n\nfour parts\n' })
  await expect.poll(() => written()?.title.en).toBe('Chords in four parts')
  expect(saved()).toEqual([ONE])
})

it('goes from the title to the summary with Enter, and on to a new line of text', async () => {
  await opened(ONE)
  await caret('Chords', 6)
  await press('{Enter}In short{Enter}Hello')
  await expect.poll(() => written()?.summary.en).toBe('In short')
  expect(written()?.title.en).toBe('Chords')
  expect(written()?.sections.flatMap((section) => section.blocks)).toEqual([text('Hello', ''), ONE])
})

const NOTE: LessonBlock = {
  kind: 'note',
  rule: { en: 'Rule', ru: '' },
  text: { en: 'Words', ru: '' },
}

it('goes from the name of a rule to its words with Enter, and takes what follows to a new line', async () => {
  await opened(NOTE, TWO)
  await caret('Rule', 4)
  await press('{Enter}My {Enter}Hello ')
  await expect
    .poll(saved)
    .toEqual([
      { kind: 'note', rule: { en: 'Rule', ru: '' }, text: { en: 'My', ru: '' } },
      text('Hello Words', ''),
      TWO,
    ])
})

it('pastes a whole copied lesson into the title: its title there, its text below', async () => {
  await opened(ONE, NOTE, { kind: 'chords', symbols: ['C', 'F'] })
  await caret('One', 1)
  await press('{ControlOrMeta>}a{/ControlOrMeta}')
  const clipboardData = new DataTransfer()
  elementIn(document, '.ProseMirror', HTMLElement)?.dispatchEvent(
    new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData }),
  )
  await caret('Chords', 6)
  paste({ 'text/html': clipboardData.getData('text/html') })
  await expect.poll(() => written()?.title.en).toBe('ChordsChords')
  expect(written()?.sections).toHaveLength(2)
  expect(written()?.sections[1]).toEqual(written()?.sections[0])
})

it('pastes a table of a web page as a line for each row, its cells apart', async () => {
  await opened(ONE)
  await caret('One', 3)
  await press('{Enter}')
  paste({
    'text/html':
      '<table><tr><th>Note</th><th>Key</th></tr><tr><td>C</td><td><b>white</b></td></tr></table>',
  })
  await expect.poll(saved).toEqual([ONE, text('Note · Key', ''), text('C · **white**', '')])
})

it('writes below the whole list when one of its items is chosen', async () => {
  await opened({ kind: 'bullets', bullets: [{ en: 'One', ru: 'Раз' }] }, TWO)
  await page.getByText('One', { exact: true }).click({ modifiers: ['ControlOrMeta'] })
  await press('hey')
  await expect.poll(() => saved()?.[1]).toEqual(text('hey', ''))
  expect(saved()).toHaveLength(3)
})

it('pastes below a chosen block, and keeps the block', async () => {
  const chords: LessonBlock = { kind: 'chords', symbols: ['C', 'F'] }
  await opened(chords, TWO)
  const block = document.querySelector('[data-example]')
  if (!block) throw new Error('The chords have no block')
  await userEvent.click(block, { position: { x: 2, y: 2 } })
  paste({ 'text/plain': 'Words' })
  await expect.poll(saved).toEqual([chords, text('Words', ''), TWO])
})
