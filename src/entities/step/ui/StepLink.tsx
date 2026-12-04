import { Link } from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { stepLink, type LinkedStep } from '../model/step-link'

export function StepLink({
  step,
  ...props
}: { step: LinkedStep } & Omit<ComponentProps<'a'>, 'href'>) {
  return <Link {...stepLink(step)} {...props} />
}
