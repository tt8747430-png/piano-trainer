import { NoteSpelling } from '@piano/ui/lib'
import { midi, note, parseKey, type SpelledNote } from '@piano/music'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import type { Question } from '@/features/trainer'
import { allLocalesReady, i18n, InLocale } from '@/shared/i18n'
import { useRoundWords } from './use-round-words'

beforeAll(allLocalesReady)

function Said({ question }: { question: Question }) {
  const { prompt, why } = useRoundWords()
  return <p>{[prompt(question), why(question)].join(' | ')}</p>
}

const said = async (question: Question) => {
  const { container } = await render(
    <I18nextProvider i18n={i18n}>
      <InLocale locale="ru">
        <NoteSpelling value={({ letter }) => letter}>
          <Said question={question} />
        </NoteSpelling>
      </InLocale>
    </I18nextProvider>,
  )
  await expect.poll(() => container.textContent).not.toBe('')
  return container.textContent.replaceAll(/[\u00a0\u2060]/g, (sign) =>
    sign === '\u00a0' ? ' ' : '',
  )
}

const above = (lowNote: SpelledNote, highNote: SpelledNote) => ({
  low: midi(61),
  high: midi(64),
  lowNote,
  highNote,
  way: 'up' as const,
})

it('names the notes of an interval in words inside a Russian sentence', async () => {
  expect(
    await said({
      mode: 'interval-card',
      show: 'name',
      interval: 'M3',
      ...above(note('B', -1), note('D')),
    }),
  ).toContain('Большая терция вверх: си-бемоль – ре |')
})

it('names a double flat as one', async () => {
  expect(
    await said({ mode: 'build-interval', interval: 'm3', ...above(note('G', -1), note('B', -2)) }),
  ).toMatch(/вверх от соль-бемоль \| .*: соль-бемоль – си-дубль-бемоль;/)
})

it('explains a key in a mode by its own name', async () => {
  const key = parseKey('D dorian')
  if (!key) throw new Error('not a key')
  expect(
    await said({ mode: 'key-signature', key, ask: 'name', options: [], answer: 'D dorian' }),
  ).toContain('| Ре дорийский: ни диезов')
})

function Asked({ question }: { question: Question }) {
  return <p>{useRoundWords().prompt(question)}</p>
}

it('keeps a note name whole at its hyphen in the question', async () => {
  const { container } = await render(
    <I18nextProvider i18n={i18n}>
      <InLocale locale="ru">
        <NoteSpelling value={({ letter }) => letter}>
          <Asked
            question={{
              mode: 'interval-card',
              show: 'name',
              interval: 'M3',
              ...above(note('F', 1), note('A', 1)),
            }}
          />
        </NoteSpelling>
      </InLocale>
    </I18nextProvider>,
  )
  await expect.poll(() => container.textContent).toContain('фа\u2060-\u2060диез')
})
