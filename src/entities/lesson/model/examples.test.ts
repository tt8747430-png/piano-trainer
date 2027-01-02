import { expect, it } from 'vitest'
import { C_MAJOR } from '@piano/music'
import { examplesRead, type Lesson, type LessonBlock, type LessonLink } from '@/entities/lesson'

const text = { en: 'Words', ru: 'Слова' }
const lessonOf = (block: LessonBlock): Lesson => ({
  id: 'chords',
  title: text,
  summary: text,
  sections: [{ heading: text, blocks: [block] }],
})
const link = (target: LessonLink): LessonBlock => ({ kind: 'link', title: text, target })
const voiced = (hands: string): LessonBlock => ({
  kind: 'voicings',
  voicings: [{ symbol: 'G7', hands }],
})
const versions = (...symbols: string[]): LessonBlock => ({
  kind: 'variants',
  variants: symbols.map((symbol) => ({
    label: text,
    caption: text,
    example: { kind: 'chords', symbols: [symbol] },
  })),
})

it.each([
  ['a link to a chord', link({ opens: 'chords', chord: 'F♯m7' }), true],
  ['a link to no chord', link({ opens: 'chords', chord: '' }), false],
  ['a link to a mistyped chord', link({ opens: 'chords', chord: 'H#' }), false],
  [
    'a link to a progression',
    link({ opens: 'progressions', numerals: 'ii V I', key: C_MAJOR }),
    true,
  ],
  [
    'a link to a mistyped progression',
    link({ opens: 'progressions', numerals: 'ii 9 I', key: C_MAJOR }),
    false,
  ],
  [
    'a link that plays a mistyped progression',
    link({ opens: 'player', numerals: 'ii 9 I', key: C_MAJOR }),
    false,
  ],
  ['a link between two chords', link({ opens: 'between', from: 'C', to: 'G', key: C_MAJOR }), true],
  [
    'a link between a chord and no chord',
    link({ opens: 'between', from: 'C', to: 'H#', key: C_MAJOR }),
    false,
  ],
  ['a link to a song’s mistyped chords', link({ opens: 'song-chords', chords: 'C H#' }), false],
  ['two hands of a voicing', voiced('G2 | D4 F4 B4'), true],
  ['a voicing with a mistyped key', voiced('G2 | zzz'), false],
  ['versions', versions('C', 'Am'), true],
  ['versions with a mistyped chord in the second', versions('C', 'H#'), false],
])('says whether a learner can read %s', (_, block, reads) => {
  expect(examplesRead(lessonOf(block))).toBe(reads)
})
