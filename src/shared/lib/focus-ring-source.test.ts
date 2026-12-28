import { expect, it } from 'vitest'

const SOURCES = import.meta.glob<string>(
  ['/src/**/*.{tsx,ts,css}', '/packages/ui/src/**/*.{tsx,ts,css}', '!/**/*.test.*'],
  { query: '?raw', import: 'default', eager: true },
)
const RING_COLOUR =
  /var\(--(color-)?ring\)|\b(outline|ring|border|bg|text|stroke|fill|decoration)-ring\b/
const FOCUS_IN_ITS_OWN_COLOUR =
  /focus(-visible)?:outline-(?!none|hidden|offset-|\d|solid|\(--focus-ring\))[a-z([]/
const DRAWS_IT = ['/src/styles/theme.css']

it('leaves the ring colour to --focus-ring, so a click shows no box and what is chosen is blue', () => {
  const users = Object.entries(SOURCES)
    .filter(([, text]) => RING_COLOUR.test(text))
    .map(([path]) => path)
  expect(users.toSorted()).toEqual(DRAWS_IT)
})

it('lets no control draw its focus in a colour of its own', () => {
  const users = Object.entries(SOURCES)
    .filter(([, text]) => FOCUS_IN_ITS_OWN_COLOUR.test(text))
    .map(([path]) => path)
  expect(users).toEqual([])
})
