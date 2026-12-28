import type { ReactNode } from 'react'

export function PageSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className="flex scroll-mt-4 flex-col gap-6 border-t border-hairline px-4 py-8 outline-none lg:px-12 lg:py-12"
    >
      <h2 className="font-sans text-2xl font-semibold tracking-title">{title}</h2>
      {children}
    </section>
  )
}
