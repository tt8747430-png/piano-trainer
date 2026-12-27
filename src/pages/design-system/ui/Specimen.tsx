import {
  Children,
  cloneElement,
  isValidElement,
  use,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { codeOf } from '../model/code-of'
import type { ComponentName } from '../model/pages'
import { childrenOf, statesWith, targetProps } from '../model/target'
import { Code } from './Code'
import { Playground } from './Playground'
import { ShownContext } from './shown'

const STAGE =
  'flex flex-wrap items-center justify-center gap-3 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch'

const elementsOf = (children: ReactNode): readonly ReactElement[] =>
  Children.toArray(children).filter((each) => isValidElement(each))

function Stage({
  element,
  wide,
  title,
  mounted,
}: {
  element: ReactNode
  wide: boolean
  title?: string
  mounted?: ReactElement
}) {
  const bare = use(ShownContext)?.bare ?? false
  const layout = wide ? '' : undefined
  if (bare)
    return (
      <div data-wide={layout} className={`${STAGE} data-wide:w-full`}>
        {element}
      </div>
    )
  const code = codeOf(...elementsOf(element), ...elementsOf(mounted))
  return (
    <figure className="flex flex-col gap-3">
      {title ? <figcaption className="font-semibold">{title}</figcaption> : null}
      <div className="overflow-hidden rounded-control border border-border">
        <div data-wide={layout} className={`${STAGE} min-h-36 bg-card px-4 py-10 lg:px-10`}>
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
  mounted,
}: {
  children: ReactNode
  wide?: boolean
  title?: string
  mounted?: ReactElement
}) {
  const playing = use(ShownContext)?.playing
  const [first] = elementsOf(children)
  if (playing && first)
    return (
      <Playground
        name={playing}
        element={first}
        {...(mounted ? { mounted } : {})}
        reach={() => false}
        onReset={() => undefined}
        wide={wide}
      />
    )
  return (
    <Stage
      element={children}
      wide={wide}
      {...(title ? { title } : {})}
      {...(mounted ? { mounted } : {})}
    />
  )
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
  const playing = use(ShownContext)?.playing
  const element = children(value, setValue)
  if (playing)
    return (
      <Playground
        name={playing}
        element={element}
        reach={(of, prop, wanted) => {
          const next = statesWith(value, wanted).filter(
            (state) => targetProps(children(state, setValue), of)?.[prop] === wanted,
          )
          for (const state of next.slice(0, 1)) setValue(state)
          return next.length > 0
        }}
        onReset={() => setValue(start)}
        wide={wide}
      />
    )
  return <Stage element={element} wide={wide} />
}

export function Specimen({ name, children }: { name: ComponentName; children: ReactNode }) {
  const shown = use(ShownContext)
  const playing = useMemo(() => ({ name, bare: false, playing: name }), [name])
  if (shown?.name !== name) return null
  if (shown.bare) return children
  const [first, ...others] = elementsOf(children)
  const several =
    first?.type === Show && childrenOf(first).filter((each) => isValidElement(each)).length > 1
  return (
    <>
      <ShownContext value={playing}>{first}</ShownContext>
      {several && first ? cloneElement(first, { key: 'whole' }) : null}
      {others}
    </>
  )
}
