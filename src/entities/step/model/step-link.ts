import type { RegisteredRouter, ValidateNavigateOptions } from '@tanstack/react-router'
import { qualitiesIn } from '@piano/music'
import { qualityParams, type Up } from '@/shared/lib'
import type { Step } from './types'

export type LinkedStep = Exclude<Step, { readonly kind: 'piece' }>

function opens<TOptions>(options: ValidateNavigateOptions<RegisteredRouter, TOptions>): Up
function opens(options: ValidateNavigateOptions): Up {
  return options
}

export function stepLink(step: LinkedStep, course?: string): Up {
  switch (step.kind) {
    case 'lesson':
      return opens({
        to: '/lessons/$lessonId',
        params: { lessonId: step.lessonId },
        search: course === undefined ? {} : { course },
      })
    case 'course-lesson':
      return opens({
        to: '/courses/$courseId/$lessonId',
        params: { courseId: step.courseId, lessonId: step.lessonId },
      })
    case 'scale':
      return opens({
        to: '/practice/scales',
        search: { kind: step.scale, step: `scale:${step.scale}` },
      })
    case 'chords': {
      const [quality] = qualitiesIn(step.family)
      return opens({
        to: '/practice/chords',
        search: { ...(quality ? qualityParams(quality) : {}), step: `chords:${step.family}` },
      })
    }
  }
}
