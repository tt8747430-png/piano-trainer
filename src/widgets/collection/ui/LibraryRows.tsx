import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

const INSET_LIST =
  "card flex flex-col overflow-hidden [&>li+li]:relative [&>li+li]:before:absolute [&>li+li]:before:top-0 [&>li+li]:before:right-0 [&>li+li]:before:left-21 [&>li+li]:before:h-px [&>li+li]:before:bg-border [&>li+li]:before:content-['']"

export function LibraryRows({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn(INSET_LIST, className)}>{children}</ul>
}
