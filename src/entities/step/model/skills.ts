import {
  chordFamily,
  chordSkill,
  qualitiesIn,
  scaleSkill,
  skillOf,
  type SkillId,
} from '@/shared/lib/music'
import type { Step } from './types'

export function stepOfSkill(id: SkillId): Step {
  const skill = skillOf(id)
  return skill.kind === 'chord'
    ? { kind: 'chords', family: chordFamily(skill.quality) }
    : { kind: 'scale', scale: skill.scale }
}

export function skillsOfStep(step: Step): SkillId[] {
  switch (step.kind) {
    case 'lesson':
    case 'course-lesson':
      return []
    case 'chords':
      return qualitiesIn(step.family).map(chordSkill)
    case 'scale':
      return [scaleSkill(step.scale)]
    case 'piece':
      return []
  }
}
