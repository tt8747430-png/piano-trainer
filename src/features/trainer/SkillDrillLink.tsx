import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { skillOf, type SkillId } from '@piano/music'
import { CUSTOM } from './trainer-view'

interface SkillDrillLinkProps extends ComponentProps<'a'> {
  readonly skill: SkillId
}

export function SkillDrillLink({ skill, ...props }: SkillDrillLinkProps) {
  const asked = skillOf(skill)
  return asked.kind === 'chord' ? (
    <Link
      to="/practice/trainer/$trainerId"
      params={{ trainerId: 'chords' }}
      search={{ level: CUSTOM, chords: asked.quality, drill: 'entry' }}
      {...props}
    />
  ) : (
    <Link
      to="/practice/trainer/$trainerId"
      params={{ trainerId: 'build-scale' }}
      search={{ level: CUSTOM, scales: asked.scale }}
      {...props}
    />
  )
}
