import { expect, it } from 'vitest'
import { allJourneys, journeySteps, lessonPlace } from '@/entities/lesson'
import { stepIdOf } from '@/entities/step'
import { levelNumbers } from './level-numbers'

it('numbers a lesson in its level as the lesson’s own page does', () => {
  for (const journey of allJourneys()) {
    const numbers = levelNumbers(journey)
    for (const step of journeySteps(journey))
      if (step.kind === 'lesson')
        expect([step.lessonId, numbers.get(stepIdOf(step))]).toEqual([
          step.lessonId,
          lessonPlace(step.lessonId)?.n,
        ])
  }
})
