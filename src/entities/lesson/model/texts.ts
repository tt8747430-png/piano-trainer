import type { LocalText } from '@piano/ui/lib'
import type { LessonBlock, LessonSection } from './types'

export function blockTexts(block: LessonBlock): readonly LocalText[] {
  switch (block.kind) {
    case 'text':
      return [...(block.lead ? [block.lead] : []), block.text]
    case 'subheading':
      return [block.text]
    case 'steps':
      return block.steps
    case 'bullets':
      return block.bullets
    case 'table':
      return block.rows.flat()
    case 'note':
      return [block.text, ...(block.rule ? [block.rule] : [])]
    case 'question':
      return [block.ask]
    case 'link':
      return [block.title]
    case 'image':
      return [block.alt]
    default:
      return []
  }
}

const inBothOrNeither = ({ en, ru }: LocalText): boolean =>
  (en.trim() === '') === (ru.trim() === '')

export const cellsTranslated = (sections: readonly LessonSection[]): boolean =>
  sections.every(({ blocks }) =>
    blocks.every((block) => block.kind !== 'table' || block.rows.flat().every(inBothOrNeither)),
  )
