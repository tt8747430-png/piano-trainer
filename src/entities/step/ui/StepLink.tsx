import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { stepLink, type LinkedStep } from '../model/step-link'

export function StepLink({
  step,
  course,
  ...props
}: { step: LinkedStep; course?: string | undefined } & Omit<ComponentProps<'a'>, 'href'>) {
  return <Link {...stepLink(step, course)} {...props} />
}
