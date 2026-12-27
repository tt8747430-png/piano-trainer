import { Children, isValidElement, use, useState, type ReactElement, type ReactNode } from 'react'
import { codeOf } from '../model/code-of'
import type { ComponentName } from '../model/pages'
import { Code } from './Code'
import { ShownContext } from './shown'

const STAGE =
  'flex flex-wrap items-center justify-center gap-3 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch'

function Stage({ element, wide, title }: { element: ReactNode; wide: boolean; title?: string }) {
  const bare = use(ShownContext)?.bare ?? false
  const layout = wide ? '' : undefined
  if (bare)
    return (
      <div data-wide={layout} className={`${STAGE} data-wide:w-full`}>
        {element}
      </div>
    )
  const code = Children.toArray(element)
    .filter((each) => isValidElement(each))
    .map(codeOf)
    .join('\n')
  return (
    <figure className="flex flex-col gap-3">
      {title ? <figcaption className="font-semibold">{title}</figcaption> : null}
      <div className="overflow-hidden rounded-control border border-border">
        <div data-wide={layout} className={`${STAGE} min-h-44 bg-background px-4 py-10 lg:px-10`}>
          {element}
        </div>
        <div className="border-t border-border bg-card">
          <Code code={code} />
        </div>
      </div>
    </figure>
  )
}

export function Show({
  children,
  wide = false,
  title,
}: {
  children: ReactNode
  wide?: boolean
  title?: string
}) {
  return <Stage element={children} wide={wide} {...(title ? { title } : {})} />
}

export function Live<T>({
  start,
  children,
  wide = false,
}: {
  start: T
  children: (value: T, set: (value: T) => void) => ReactElement
  wide?: boolean
}) {
  const [value, setValue] = useState(start)
  return <Stage element={children(value, setValue)} wide={wide} />
}

export function Specimen({ name, children }: { name: ComponentName; children: ReactNode }) {
  return use(ShownContext)?.name === name ? children : null
}
