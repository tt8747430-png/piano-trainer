import { C_MAJOR, parseChordSymbol, parseNoteName, parseNumerals, typedSearch } from '@piano/music'
import { noteLine, voicingKeys } from '@/shared/lib/schedule'
import type { Lesson, LessonBlock, LessonLink } from './types'

type ExampleKind = 'chords' | 'notes' | 'bass' | 'numerals' | 'answer' | 'answerNotes' | 'chord'

export interface LessonExample {
  readonly key: string
  readonly kind: ExampleKind
  readonly section: number
  readonly text: string
}

type Sectioned = Pick<Lesson, 'sections'>

type Path = readonly (string | number)[]

function blockExamples(block: LessonBlock): (readonly [ExampleKind, string, string])[] {
  switch (block.kind) {
    case 'chords':
      return [['chords', 'symbols', block.symbols.join(' ')]]
    case 'notes':
      return [
        ['notes', 'notes', block.notes],
        ...(block.bass === undefined ? [] : [['bass', 'bass', block.bass] as const]),
      ]
    case 'progression':
      return [['numerals', 'numerals', block.numerals]]
    case 'question':
      return 'chord' in block.answer
        ? [['answer', 'answer', block.answer.chord]]
        : [['answerNotes', 'answer', block.answer.notes.join(' ')]]
    case 'link':
      return block.target.opens === 'chords'
        ? [['chord', 'target', block.target.chord]]
        : block.target.opens === 'progressions'
          ? [['numerals', 'target', block.target.numerals]]
          : []
    default:
      return []
  }
}

export function lessonExamples(lesson: Sectioned): LessonExample[] {
  return lesson.sections.flatMap((section, s) =>
    section.blocks.flatMap((block, b) =>
      blockExamples(block).map(([kind, field, text]) => ({
        key: ['sections', s, 'blocks', b, field].join('.'),
        kind,
        section: s,
        text,
      })),
    ),
  )
}

const pathOf = (key: string): Path =>
  key.split('.').map((step) => (/^\d+$/.test(step) ? Number(step) : step))

function blockAt(
  lesson: Sectioned,
  key: string,
): { block: LessonBlock; field: string } | undefined {
  const [, s, , b, field] = pathOf(key)
  const block =
    typeof s === 'number' && typeof b === 'number' ? lesson.sections[s]?.blocks[b] : undefined
  return block && typeof field === 'string' ? { block, field } : undefined
}

const wordsOf = (text: string): string[] => text.split(/\s+/).filter(Boolean)

function withTarget(target: LessonLink, text: string): LessonLink {
  switch (target.opens) {
    case 'chords':
      return { ...target, chord: text.trim() }
    case 'progressions':
      return { ...target, numerals: text }
    default:
      return target
  }
}

function writtenAs(block: LessonBlock, kind: ExampleKind, text: string): unknown {
  if (block.kind === 'link') return withTarget(block.target, text)
  if (kind === 'chords') return wordsOf(text)
  if (kind === 'answer') return { chord: text.trim() }
  if (kind === 'answerNotes' && block.kind === 'question')
    return { ...block.answer, notes: wordsOf(text) }
  return text
}

export function withExample(lesson: Lesson, key: string, text: string): Lesson {
  const example = lessonExamples(lesson).find((each) => each.key === key)
  const at = blockAt(lesson, key)
  if (!example || !at) return lesson
  const value = writtenAs(at.block, example.kind, text)
  const [, s, , b] = pathOf(key)
  return {
    ...lesson,
    sections: lesson.sections.map((section, i) =>
      i !== s
        ? section
        : {
            ...section,
            blocks: section.blocks.map((block, j) =>
              j === b ? { ...block, [at.field]: value } : block,
            ),
          },
    ),
  }
}

function firstUnread(words: readonly string[], reads: (word: string) => boolean): string | null {
  return words.find((word) => !reads(word)) ?? null
}

export function exampleProblem(lesson: Sectioned, example: LessonExample): string | null {
  const at = blockAt(lesson, example.key)
  const now = lessonExamples(lesson).find((each) => each.key === example.key)
  if (!at || !now) return ''
  if (now.text.trim() === '') return ''
  const { block } = at
  switch (now.kind) {
    case 'chords':
      return firstUnread(wordsOf(now.text), (symbol) => {
        try {
          parseChordSymbol(symbol)
          return true
        } catch {
          return false
        }
      })
    case 'notes':
    case 'bass': {
      if (block.kind !== 'notes') return ''
      const options = {
        hand: now.kind === 'bass' ? ('lh' as const) : ('rh' as const),
        meter: block.meter ?? '4/4',
        key: block.key ?? C_MAJOR,
      }
      try {
        noteLine(now.text, options)
        return null
      } catch {
        return (
          firstUnread(wordsOf(now.text), (token) => {
            try {
              noteLine(token, options)
              return true
            } catch {
              return false
            }
          }) ?? now.text
        )
      }
    }
    case 'numerals':
      return parseNumerals(now.text) ? null : now.text
    case 'answer':
    case 'chord':
      try {
        parseChordSymbol(now.text.trim())
        return null
      } catch {
        return now.text.trim()
      }
    case 'answerNotes':
      return firstUnread(wordsOf(now.text), (name) => parseNoteName(name) !== null)
  }
}

const withVersionsApart = (lesson: Sectioned): Sectioned => ({
  sections: lesson.sections.map((section) => ({
    ...section,
    blocks: section.blocks.flatMap((block) =>
      block.kind === 'variants' ? block.variants.map(({ example }) => example) : [block],
    ),
  })),
})

function unreadLink(target: LessonLink): string | null {
  switch (target.opens) {
    case 'player':
      return parseNumerals(target.numerals) ? null : target.numerals
    case 'between': {
      const chords = `${target.from} ${target.to}`
      return typedSearch(chords, target.key) ? null : chords
    }
    case 'song-chords':
      return typedSearch(target.chords, C_MAJOR) ? null : target.chords
    default:
      return null
  }
}

function readsHands(hands: string): boolean {
  try {
    voicingKeys(hands)
    return true
  } catch {
    return false
  }
}

function unreadBlock(block: LessonBlock): string | null {
  if (block.kind === 'link') return unreadLink(block.target)
  if (block.kind === 'voicings')
    return firstUnread(
      block.voicings.map(({ hands }) => hands),
      readsHands,
    )
  return null
}

export function unreadExample(lesson: Sectioned): string | null {
  const apart = withVersionsApart(lesson)
  const problems = [
    ...lessonExamples(apart).map((example) => exampleProblem(apart, example)),
    ...apart.sections.flatMap(({ blocks }) => blocks.map(unreadBlock)),
  ]
  return problems.find((problem) => problem !== null) ?? null
}

export const examplesRead = (lesson: Sectioned): boolean => unreadExample(lesson) === null
