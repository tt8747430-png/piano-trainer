import { expect, it } from 'vitest'
import { bothLessonsKept } from './both-lessons'

const saved = (name: string, text: string) => ({
  lessons: [{ id: 'lesson-7', title: { en: name }, blocks: [text] }],
})
const base = saved('Scales', 'one')

it('keeps the text that lost as a lesson beside the other', () => {
  const [mine, theirs] = [saved('Scales', 'two'), saved('Scales', 'three')]
  const { data, kept } = bothLessonsKept(
    { merged: mine, mine, theirs, base },
    'From another device',
  )
  expect(kept).toBe(1)
  expect(data.lessons).toEqual([
    mine.lessons[0],
    {
      id: expect.stringMatching(/^lesson-(?!7$)\d+$/),
      title: { en: 'Scales (From another device)' },
      blocks: ['three'],
    },
  ])
})

it.each([
  ['only one device changed it', saved('Scales', 'two'), base],
  ['only the names differ', saved('Major scales', 'two'), saved('Minor scales', 'two')],
])('adds nothing where %s', (_what, mine, theirs) => {
  expect(bothLessonsKept({ merged: mine, mine, theirs, base }, 'x')).toEqual({
    data: mine,
    kept: 0,
  })
})
