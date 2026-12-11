import {
  exampleProblem,
  lessonExamples,
  withExample,
  type Lesson,
  type LessonBlock,
  type LessonExample,
} from '@/entities/lesson'

const alone = (block: LessonBlock): Lesson => ({
  id: 'block',
  title: { en: '', ru: '' },
  summary: { en: '', ru: '' },
  sections: [{ heading: { en: '', ru: '' }, blocks: [block] }],
})

export const blockExamples = (block: LessonBlock): LessonExample[] => lessonExamples(alone(block))

export function withBlockExample(
  block: LessonBlock,
  example: LessonExample,
  text: string,
): LessonBlock {
  return withExample(alone(block), example.key, text).sections[0]?.blocks[0] ?? block
}

export const blockExampleProblem = (block: LessonBlock, example: LessonExample): string | null =>
  exampleProblem(alone(block), example)

export const blockReads = (block: LessonBlock): boolean =>
  blockExamples(block).every((example) => blockExampleProblem(block, example) === null)
