import type { LocalText } from '@/shared/i18n'
import { blockTexts } from './texts'
import type { Lesson, LessonBlock } from './types'

const hasWords = (text: LocalText): boolean => text.en.trim() !== '' || text.ru.trim() !== ''

function writtenBlock(block: LessonBlock): LessonBlock | null {
  switch (block.kind) {
    case 'image':
      return block.src === '' ? null : block
    case 'steps': {
      const steps = block.steps.filter(hasWords)
      return steps.length > 0 ? { ...block, steps } : null
    }
    case 'bullets': {
      const bullets = block.bullets.filter(hasWords)
      return bullets.length > 0 ? { ...block, bullets } : null
    }
    default: {
      const texts = blockTexts(block)
      return texts.length === 0 || texts.some(([, , text]) => hasWords(text)) ? block : null
    }
  }
}

export const writtenLesson = (lesson: Lesson): Lesson => ({
  ...lesson,
  sections: lesson.sections.flatMap((section) => {
    const blocks = section.blocks.flatMap((block) => writtenBlock(block) ?? [])
    const said = hasWords(section.heading) || (section.takeaway && hasWords(section.takeaway))
    return blocks.length > 0 || said ? [{ ...section, blocks }] : []
  }),
})
