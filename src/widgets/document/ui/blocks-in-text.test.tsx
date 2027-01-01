import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { elementIn } from '@piano/ui/lib'
import { ChordFunctionTiles } from '@piano/ui/music'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson } from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { LessonTextEditor } from './RichTextEditor'

await allLocalesReady()

const ASK = 'Which chord is this?'
const LESSON: Lesson = {
  ...blankLesson('x'),
  title: { en: 'Chords', ru: '' },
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

it('changes the block chosen in the text from its settings, without moving the text', async () => {
  const changed = vi.fn<(lesson: Lesson) => void>()
  await render(<LessonTextEditor initial={LESSON} locale="en" onChange={changed} />)
  const field = page.getByRole('textbox', { name: 'Question' })
  await field.click()
  const box = field.element()
  const { top } = box.getBoundingClientRect()
  await page.getByRole('button', { name: 'Settings and style' }).click()
  const settings = page.getByRole('dialog', { name: 'Question' })
  await settings.getByRole('textbox', { name: 'Answer' }).fill('Am')
  expect(box.getBoundingClientRect().top).toBe(top)
  expect(changed.mock.lastCall?.[0].sections[0]?.blocks[1]).toMatchObject({
    kind: 'question',
    answer: { chord: 'Am' },
  })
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

it('chooses the block that is clicked, beside its words too', async () => {
  await render(<LessonTextEditor initial={LESSON} locale="en" onChange={() => undefined} />)
  const question = page.getByRole('textbox', { name: 'Question' })
  const block = question.element().closest('[data-example]')
  if (!block) throw new Error('The question has no block')
  await userEvent.click(block, { position: { x: 2, y: block.getBoundingClientRect().height - 2 } })
  await expect.element(page.getByRole('button', { name: 'Settings and style' })).toBeEnabled()
  expect(block.hasAttribute('data-chosen')).toBe(true)
})

const named = (en: string, ru: string, symbols: readonly string[]) => ({
  label: { en, ru },
  caption: { en: `${en} chords`, ru: `${ru} аккорды` },
  example: { kind: 'chords' as const, symbols: [...symbols] },
})

it('opens the settings of a block with versions, not of the text above it', async () => {
  const lesson: Lesson = {
    ...LESSON,
    sections: [
      {
        heading: { en: 'First', ru: 'Первый' },
        blocks: [
          { kind: 'text', text: { en: 'Listen', ru: 'Послушайте' } },
          {
            kind: 'variants',
            variants: [named('Major', 'Мажорные', ['C']), named('Minor', 'Минорные', ['Am'])],
          },
        ],
      },
    ],
  }
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <LessonTextEditor initial={lesson} locale="en" onChange={() => undefined} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <RouterProvider router={router} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await page.getByText('Listen').click()
  await page.getByText('Major chords').click()
  await page.getByRole('button', { name: 'Settings and style' }).click()
  await expect.element(page.getByRole('dialog')).toHaveAccessibleName('Versions')
})

const WRITTEN: Lesson = {
  ...LESSON,
  sections: [
    {
      heading: { en: 'First', ru: 'Первый' },
      blocks: [
        { kind: 'text', text: { en: 'Listen', ru: 'Послушайте' } },
        { kind: 'chords', symbols: ['C'] },
      ],
    },
  ],
}

it('puts the caret in a new question, so that what is typed next is its words', async () => {
  const changed = vi.fn<(lesson: Lesson) => void>()
  await render(<LessonTextEditor initial={WRITTEN} locale="en" onChange={changed} />)
  await page.getByText('Listen').click()
  await userEvent.keyboard('{End}{Enter}/question')
  await expect.element(page.getByRole('option', { name: 'Question' })).toBeVisible()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('textbox', { name: 'Question' })).toHaveFocus()
  await userEvent.keyboard('Play a D.')
  expect(changed.mock.lastCall?.[0].sections[0]?.blocks[1]).toMatchObject({
    kind: 'question',
    ask: { en: 'Play a D.' },
  })
})

it('keeps a chosen block when something is typed, and writes it below', async () => {
  const changed = vi.fn<(lesson: Lesson) => void>()
  await render(<LessonTextEditor initial={WRITTEN} locale="en" onChange={changed} />)
  await expect.element(page.getByText('Listen')).toBeVisible()
  const chords = await vi.waitUntil(() =>
    elementIn(document, '[data-example="chords"]', HTMLElement),
  )
  await userEvent.click(chords, { position: { x: 2, y: 2 } })
  await userEvent.keyboard('Now you')
  expect(changed.mock.lastCall?.[0].sections[0]?.blocks).toMatchObject([
    { kind: 'text' },
    { kind: 'chords', symbols: ['C'] },
    { kind: 'text', text: { en: 'Now you' } },
  ])
})

it('asks for single notes in an order, and shows the answer beside the question', async () => {
  const changed = vi.fn<(lesson: Lesson) => void>()
  await render(<LessonTextEditor initial={LESSON} locale="en" onChange={changed} />)
  await page.getByRole('textbox', { name: 'Question' }).click()
  await expect.element(page.getByText('Right answer: C')).toBeVisible()
  await page.getByRole('button', { name: 'Settings and style' }).click()
  const settings = page.getByRole('dialog', { name: 'Question' })
  await settings.getByRole('radio', { name: 'Notes' }).click()
  await settings.getByRole('textbox', { name: 'Answer' }).fill('D F')
  await settings.getByRole('radio', { name: 'Low to high' }).click()
  expect(changed.mock.lastCall?.[0].sections[0]?.blocks[1]).toMatchObject({
    answer: { notes: ['D', 'F'], rising: true },
  })
  await expect.element(page.getByText('Right answer: D F')).toBeVisible()
})

it('chooses the block whose name is typed after a slash, before one that only resembles it', async () => {
  await render(<LessonTextEditor initial={WRITTEN} locale="en" onChange={() => undefined} />)
  await page.getByText('Listen').click()
  await userEvent.keyboard('{End}{Enter}/notes')
  await expect
    .element(page.getByRole('option', { name: 'Notes' }))
    .toHaveAttribute('aria-selected', 'true')
})
