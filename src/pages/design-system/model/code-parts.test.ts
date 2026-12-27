import { expect, it } from 'vitest'
import { codeParts } from './code-parts'

it.each([
  [
    '<Button size="lg">Practise</Button>',
    [
      ['tag', '<Button'],
      ['plain', ' size='],
      ['text', '"lg"'],
      ['tag', '>'],
      ['plain', 'Practise'],
      ['tag', '</Button'],
      ['tag', '>'],
    ],
  ],
  [
    "import { Row } from '@piano/ui'",
    [
      ['word', 'import'],
      ['plain', ' { Row } '],
      ['word', 'from'],
      ['plain', ' '],
      ['text', "'@piano/ui'"],
    ],
  ],
])('splits %s into parts', (code, parts) => {
  expect(codeParts(code).map(({ kind, text }) => [kind, text])).toEqual(parts)
})
