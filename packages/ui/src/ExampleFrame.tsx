import type { ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'

export function ExampleFrame({
  title,
  code,
  wide = false,
  children,
}: {
  title?: string
  code: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <figure className="flex flex-col gap-3">
      {title ? <figcaption className="font-semibold">{title}</figcaption> : null}
      <div className="overflow-hidden rounded-card border border-border">
        <div
          data-wide={wide ? '' : undefined}
          className="flex min-h-36 flex-wrap items-center justify-center gap-3 bg-background px-4 py-8 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch lg:px-8"
        >
          {children}
        </div>
        <div className="border-t border-border bg-card">
          <CodeBlock code={code} />
        </div>
      </div>
    </figure>
  )
}
