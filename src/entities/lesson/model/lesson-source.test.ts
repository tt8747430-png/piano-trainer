import { expect, it } from 'vitest'
import { compileLesson } from './lesson-source'

const lesson = (body: string) =>
  `---\nid: "x"\ntitle: "X"\nsummary: "S"\n---\n\n## First\n\n${body}\n`
const CHORD = '{% chord symbols=["C"] /%}'

it.each([
  ['a second paragraph in a callout', '{% callout %}\nOne.\n\nTwo.\n{% /callout %}'],
  ['a second paragraph in a takeaway', '{% takeaway %}\nOne.\n\nTwo.\n{% /takeaway %}'],
  ['words before the steps', '{% steps %}\nFirst this.\n\n1. a\n2. b\n{% /steps %}'],
  ['words inside a chord', '{% chord symbols=["C"] %}\nWords.\n{% /chord %}'],
  [
    'a second answer',
    '{% question %}\nAsk.\n\n{% answer chord="F" /%}\n\n{% answer chord="G" /%}\n{% /question %}',
  ],
  [
    'a second example in a version',
    `{% variants %}\n{% variant label="A" caption="c" %}\n${CHORD}\n\n${CHORD}\n{% /variant %}\n{% /variants %}`,
  ],
  [
    'words in a row of a table',
    '{% grid-table %}\n{% row %}\n- a\n- b\n\nWords.\n{% /row %}\n{% /grid-table %}',
  ],
])('refuses %s, which a lesson has no place for', (_, body) => {
  expect(compileLesson(lesson(body), { ru: {} }).ok).toBe(false)
})
