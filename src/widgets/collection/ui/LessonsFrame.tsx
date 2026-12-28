import type { ReactNode } from 'react'

export function LessonsFrame({ about, children }: { about: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-1 grid gap-8 lg:mt-2 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start xl:gap-12">
      <div className="flex min-w-0 flex-col gap-2 xl:sticky xl:top-[calc(var(--screen-bar,0px)+--spacing(2))]">
        {about}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
