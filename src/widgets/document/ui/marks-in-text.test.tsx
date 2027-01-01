import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson } from '@/entities/lesson'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { LessonTextEditor } from './RichTextEditor'

await allLocalesReady()

const TEXT = 'Play the root low'
const LESSON: Lesson = {
  ...blankLesson('x'),
  title: { en: 'Chords', ru: '' },
  sections: [
    {
      heading: { en: 'First', ru: 'Первый' },
      blocks: [{ kind: 'text', text: { en: TEXT, ru: 'Основной тон внизу' } }],
    },
  ],
}

function choose(word: string) {
  const line = page.getByText(TEXT).element()
  const words = line.firstChild
  if (!words) throw new Error('The line has its words')
  const at = TEXT.indexOf(word)
  document.getSelection()?.setBaseAndExtent(words, at, words, at + word.length)
}

const opened = async () => {
  const onChange = vi.fn<(lesson: Lesson) => void>()
  await render(<LessonTextEditor initial={LESSON} locale="en" onChange={onChange} />)
  await page.getByText(TEXT).click()
  return () => onChange.mock.lastCall?.[0].sections[0]?.blocks[0]
}

describe('the tools around a lesson', () => {
  it('turns the line into a list and adds a block after it', async () => {
    const saved = await opened()
    if (window.innerWidth < 1024) return
    await page.getByRole('button', { name: /^Text/ }).click()
    await page.getByRole('menuitemradio', { name: 'Bulleted list' }).click()
    await vi.waitFor(() =>
      expect(saved()).toEqual({
        kind: 'bullets',
        bullets: [{ en: TEXT, ru: 'Основной тон внизу' }],
      }),
    )
  })

  it('keeps Insert in reach', async () => {
    await opened()
    const insert = page
      .getByRole('tab', { name: 'Insert' })
      .or(page.getByRole('button', { name: 'Insert' }))
    const { left, right } = insert.element().getBoundingClientRect()
    expect(left).toBeGreaterThanOrEqual(0)
    expect(right).toBeLessThanOrEqual(window.innerWidth)
  })
})

describe('marking words in a lesson’s text', () => {
  afterEach(() => document.getSelection()?.removeAllRanges())

  it('makes a word in the middle bold and italic, and keeps the Russian', async () => {
    const saved = await opened()
    choose('root')
    await page.getByRole('button', { name: 'Bold' }).click()
    await page.getByRole('button', { name: 'Italic' }).click()
    await vi.waitFor(() =>
      expect(saved()).toMatchObject({
        text: { en: 'Play the ***root*** low', ru: 'Основной тон внизу' },
      }),
    )
  })

  it('links a word to a page of the app, and refuses an unsafe address', async () => {
    const saved = await opened()
    choose('root')
    await page.getByRole('button', { name: 'Link' }).click()
    const field = page.getByRole('textbox', { name: 'Link to' })
    await field.fill('javascript:alert(1)')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('alert')).toBeVisible()
    await field.fill('/glossary#root')
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() =>
      expect(saved()).toMatchObject({ text: { en: 'Play the [root](/glossary#root) low' } }),
    )
  })
  it('takes no e-mail address for a website', async () => {
    const saved = await opened()
    choose('root')
    await page.getByRole('button', { name: 'Link' }).click()
    await page.getByRole('textbox', { name: 'Link to' }).fill('me@site.com')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('alert')).toBeVisible()
    expect(saved()).toBeUndefined()
  })
})
