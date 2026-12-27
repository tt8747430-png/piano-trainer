import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { DesignPageId } from '../model/pages'

export function PageLink({
  page,
  className,
  onClick,
  children,
}: {
  page: DesignPageId
  className?: string
  onClick?: (() => void) | undefined
  children: ReactNode
}) {
  return (
    <Link
      to="/docs/design-system/$page"
      params={{ page }}
      className={className}
      {...(onClick ? { onClick } : {})}
    >
      {children}
    </Link>
  )
}
