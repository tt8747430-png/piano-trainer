import { expect, it, vi } from 'vitest'
import { blankLesson } from '@/entities/lesson'
import { glossedTexts } from './glossary-words-context'

vi.mock(import('@/entities/document'), async (original) => ({
  ...(await original()),
  glossarySections: () => [
    {
      id: 'octave',
      heading: { en: 'Octave', ru: 'Октава' },
      text: { en: 'Eight notes up or down', ru: 'Восемь ступеней вверх или вниз' },
    },
  ],
}))

it('explains a word once, where the lesson first says it, though the line comes again', () => {
  const line = () => ({ en: 'Play the octave.', ru: 'Сыграйте октаву.' })
  const first = line()
  const again = line()
  const lesson = {
    ...blankLesson('octaves'),
    sections: [
      { heading: { en: 'Try it', ru: '' }, blocks: [{ kind: 'steps', steps: [first, again] }] },
    ],
  } as const
  const glossed = glossedTexts(lesson, 'en')
  const explained = [first, again].map((text) =>
    glossed.get(text)?.flatMap((parts) => parts.filter((part) => typeof part !== 'string')),
  )
  expect(explained).toMatchObject([[{ words: 'octave' }], []])
})
