import { type LocalText } from '@/shared/i18n'
import type { Lesson, LessonBlock } from './types'

type LessonTextKind =
  | 'title'
  | 'summary'
  | 'heading'
  | 'takeaway'
  | 'lead'
  | 'text'
  | 'subheading'
  | 'step'
  | 'bullet'
  | 'cell'
  | 'note'
  | 'rule'
  | 'ask'
  | 'linkTitle'
  | 'alt'

export interface LessonText {
  readonly key: string
  readonly kind: LessonTextKind
  readonly section: number | null
  readonly text: LocalText
}

type Path = readonly (string | number)[]

export function blockTexts(block: LessonBlock): (readonly [LessonTextKind, Path, LocalText])[] {
  switch (block.kind) {
    case 'text':
      return [
        ...(block.lead ? [['lead', ['lead'], block.lead] as const] : []),
        ['text', ['text'], block.text],
      ]
    case 'subheading':
      return [['subheading', ['text'], block.text]]
    case 'steps':
      return block.steps.map((step, i) => ['step', ['steps', i], step])
    case 'bullets':
      return block.bullets.map((bullet, i) => ['bullet', ['bullets', i], bullet])
    case 'table':
      return block.rows.flatMap((row, r) =>
        row.map((cell, c) => ['cell', ['rows', r, c], cell] as const),
      )
    case 'note':
      return [
        ['note', ['text'], block.text],
        ...(block.rule ? [['rule', ['rule'], block.rule] as const] : []),
      ]
    case 'question':
      return [['ask', ['ask'], block.ask]]
    case 'link':
      return [['linkTitle', ['title'], block.title]]
    case 'image':
      return [['alt', ['alt'], block.alt]]
    default:
      return []
  }
}

const keyOf = (path: Path) => path.join('.')

export function lessonTexts(lesson: Lesson): LessonText[] {
  const at = (path: Path, kind: LessonTextKind, section: number | null, text: LocalText) => ({
    key: keyOf(path),
    kind,
    section,
    text,
  })
  return [
    at(['title'], 'title', null, lesson.title),
    at(['summary'], 'summary', null, lesson.summary),
    ...lesson.sections.flatMap((section, s) => [
      at(['sections', s, 'heading'], 'heading', s, section.heading),
      ...section.blocks.flatMap((block, b) =>
        blockTexts(block).map(([kind, path, text]) =>
          at(['sections', s, 'blocks', b, ...path], kind, s, text),
        ),
      ),
      ...(section.takeaway
        ? [at(['sections', s, 'takeaway'], 'takeaway', s, section.takeaway)]
        : []),
    ]),
  ]
}
