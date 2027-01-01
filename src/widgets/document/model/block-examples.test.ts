import { expect, it } from 'vitest'
import type { LessonBlock } from '@/entities/lesson'
import { blockExamples, typedExample } from './block-examples'

const chords = (...symbols: string[]): LessonBlock => ({ kind: 'chords', symbols })

it.each([
  ['what was typed, spaces and all, while it is the block’s own', chords('C', 'Am'), 'C  Am '],
  ['a half-typed chord', chords('C', 'A#x'), 'C A#x'],
  ['the block’s own, once another block stands in its place', chords('F'), 'C Am', 'F'],
])('the field shows %s', (_, block, typed, shown = typed) => {
  expect(blockExamples(block).map((each) => typedExample(block, each, typed))).toEqual([shown])
})
