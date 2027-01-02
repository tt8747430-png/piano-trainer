import { expect, it } from 'vitest'
import { type Lesson, type LessonBlock, blankLesson } from './types'
import { blankBlock } from './structure'
import { writtenLesson } from './written'

const BLANK = { en: '', ru: '' }
const words = (en: string) => ({ en, ru: `ru ${en}` })
const blank = (kind: Parameters<typeof blankBlock>[0]) => blankBlock(kind, (n) => words(String(n)))

const lessonOf = (...sections: Lesson['sections']): Lesson => ({
  ...blankLesson('x'),
  title: { en: 'Scales', ru: '' },
  sections,
})

it('leaves out blocks nobody has written yet, and sections with nothing in them', () => {
  const text: LessonBlock = { kind: 'text', text: words('Play it slowly') }
  const lesson = lessonOf(
    {
      heading: BLANK,
      blocks: [
        blank('text'),
        blank('steps'),
        blank('table'),
        blank('rule'),
        blank('question'),
        blank('link'),
        blank('image'),
        text,
      ],
    },
    { heading: BLANK, blocks: [blank('bullets')] },
    { heading: words('Next'), blocks: [] },
  )
  expect(writtenLesson(lesson).sections).toEqual([
    { heading: BLANK, blocks: [text] },
    { heading: words('Next'), blocks: [] },
  ])
})

it('keeps music, a line written in one language, and only the written lines of a list', () => {
  const scale = blank('scale')
  const oneLanguage: LessonBlock = { kind: 'text', text: { en: '', ru: 'Играйте медленно' } }
  const lesson = lessonOf({
    heading: BLANK,
    blocks: [scale, oneLanguage, { kind: 'steps', steps: [words('Left hand'), BLANK] }],
  })
  expect(writtenLesson(lesson).sections[0]?.blocks).toEqual([
    scale,
    oneLanguage,
    { kind: 'steps', steps: [words('Left hand')] },
  ])
})

it('leaves out an “In short” nobody has written yet', () => {
  const text: LessonBlock = { kind: 'text', text: words('Play it slowly') }
  const lesson = lessonOf({ heading: words('Scales'), blocks: [text], takeaway: BLANK })
  expect(writtenLesson(lesson).sections).toEqual([{ heading: words('Scales'), blocks: [text] }])
})
