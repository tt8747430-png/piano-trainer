import { expressionGlyph, expressionText, type NoteMarks, type TextRun } from '@piano/music'
import { movesTempo } from './tempo-marks'

interface MarksTogether {
  readonly marks: NoteMarks
  readonly lost: number
}

const TEXT: readonly string[] = [
  'text',
  'textStyle',
  'textRuns',
  'textBox',
  'textBelow',
  'textSystem',
]
const EXPRESSION: readonly string[] = ['expression', 'tempoQualifier']
const DYNAMIC_WORDS: readonly string[] = ['dynamicWords', 'dynamicWordsFirst']
const LOOKS: readonly string[] = ['hidden', 'offset']
const WORDED: readonly string[] = [...TEXT, ...EXPRESSION, ...DYNAMIC_WORDS, ...LOOKS]

const only = (marks: NoteMarks, kinds: readonly string[]): NoteMarks =>
  Object.fromEntries(Object.entries(marks).filter(([kind]) => kinds.includes(kind)))

const without = (marks: NoteMarks, kinds: readonly string[]): NoteMarks =>
  Object.fromEntries(Object.entries(marks).filter(([kind]) => !kinds.includes(kind)))

const same = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other)
const hides = (marks: NoteMarks, kind: string) => marks.hidden?.includes(kind) ?? false
const holdsPhrase = (text: string, phrase: string) => ` ${text} `.includes(` ${phrase} `)

const italicText = (text: string, below: boolean): NoteMarks => ({
  text,
  textRuns: [{ style: 'character.italic' }],
  ...(below ? { textBelow: true } : {}),
})

const runsFrom = ({ textRuns = [] }: NoteMarks, from: number, length: number): TextRun[] =>
  textRuns.map(({ style, from: start = 0, to = length }) => ({
    style,
    from: from + start,
    to: from + to,
  }))

function textsTogether(first: NoteMarks, next: NoteMarks): NoteMarks {
  const { text: before } = first
  const { text: after } = next
  if (before === undefined || after === undefined) return { ...first, ...next }
  if (holdsPhrase(before, after)) return first
  const [run, ...others] = first.textRuns ?? []
  const wholly = run && others.length === 0 && run.from === undefined && run.to === undefined
  if (wholly && same(first.textRuns, next.textRuns)) return { ...first, text: `${before} ${after}` }
  const textRuns = [
    ...runsFrom(first, 0, before.length),
    ...runsFrom(next, before.length + 1, after.length),
  ]
  return { ...first, text: `${before} ${after}`, ...(textRuns.length > 0 ? { textRuns } : {}) }
}

export function marksTogether(has: NoteMarks, more: NoteMarks): MarksTogether {
  let lost = 0
  const winners = new Map<string, NoteMarks>()
  const shownOf = (kind: string) => (hides(has, kind) && !hides(more, kind) ? more : has)

  let texts = only(has, TEXT)
  if (has.text !== undefined && more.text !== undefined) {
    const shown = shownOf('text')
    winners.set('text', shown)
    if (hides(has, 'text') === hides(more, 'text')) texts = textsTogether(texts, only(more, TEXT))
    else {
      lost += 1
      texts = only(shown, TEXT)
    }
  } else texts = { ...texts, ...only(more, TEXT) }

  let expression: NoteMarks = { ...only(has, EXPRESSION), ...only(more, EXPRESSION) }
  if (has.expression && more.expression) {
    const again = expressionText(has) === expressionText(more)
    const stays = again ? shownOf('expression') : movesTempo(has) && !movesTempo(more) ? has : more
    const goes = stays === has ? more : has
    winners.set('expression', stays)
    expression = only(stays, EXPRESSION)
    if (!again && (hides(goes, 'expression') || expressionGlyph(goes.expression ?? ''))) lost += 1
    else if (!again)
      texts = textsTogether(texts, italicText(expressionText(goes), !movesTempo(goes)))
  }

  let words: NoteMarks = { ...only(has, DYNAMIC_WORDS), ...only(more, DYNAMIC_WORDS) }
  if (has.dynamicWords && more.dynamicWords) {
    words = only(has, DYNAMIC_WORDS)
    if (has.dynamicWordsFirst !== more.dynamicWordsFirst)
      texts = textsTogether(texts, italicText(more.dynamicWords, true))
    else if (!holdsPhrase(has.dynamicWords, more.dynamicWords))
      words = { ...words, dynamicWords: `${has.dynamicWords} ${more.dynamicWords}` }
  }

  const before = new Map<string, unknown>(Object.entries(without(has, WORDED)))
  for (const [kind, value] of Object.entries(without(more, WORDED))) {
    if (!before.has(kind)) continue
    const again = same(before.get(kind), value)
    winners.set(kind, again ? shownOf(kind) : more)
    if (!again) lost += 1
  }

  const hidden = [...new Set([...(has.hidden ?? []), ...(more.hidden ?? [])])].filter((kind) => {
    const winner = winners.get(kind)
    return winner === undefined || hides(winner, kind)
  })
  const offset = Object.fromEntries(
    Object.entries({ ...has.offset, ...more.offset }).map(([kind, moved]) => [
      kind,
      winners.get(kind)?.offset?.[kind] ?? moved,
    ]),
  )
  return {
    marks: {
      ...without(has, WORDED),
      ...without(more, WORDED),
      ...texts,
      ...expression,
      ...words,
      ...(hidden.length > 0 ? { hidden } : {}),
      ...(Object.keys(offset).length > 0 ? { offset } : {}),
    },
    lost,
  }
}
