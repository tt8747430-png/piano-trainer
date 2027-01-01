import { EmbeddedScreen, ExampleFrame } from '@piano/ui'
import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  use,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import parts from 'virtual:kit-options'
import { codeOf } from '../model/code-of'
import type { ComponentName } from '../model/pages'
import { childrenOf, statesWith, targetProps } from '../model/target'
import { Playground } from './Playground'
import { ShownContext } from './shown'

const elementsOf = (children: ReactNode): readonly ReactElement[] =>
  Children.toArray(children).filter((each) => isValidElement(each))

function Stage({
  element,
  wide,
  title,
  mounted,
  opened,
}: {
  element: ReactNode
  wide: boolean
  title?: string
  mounted?: ReactElement
  opened?: ReactElement | undefined
}) {
  const bare = use(ShownContext)?.bare ?? false
  if (bare)
    return (
      <div
        data-wide={wide ? '' : undefined}
        className="flex flex-wrap items-center justify-center gap-3 data-wide:w-full data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch"
      >
        {element}
      </div>
    )
  return (
    <ExampleFrame
      code={codeOf(...elementsOf(opened ?? element), ...elementsOf(mounted))}
      wide={wide}
      {...(title ? { title } : {})}
    >
      {element}
    </ExampleFrame>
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
  const { t } = useTranslation('design')
  const playing = use(ShownContext)?.playing
  const [first, second] = elementsOf(children)
  const heading = title ?? (second ? t('shows.together') : undefined)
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
      {...(heading ? { title: heading } : {})}
      {...(mounted ? { mounted } : {})}
    />
  )
}

export function Live<T>({
  start,
  children,
  wide = false,
  title,
}: {
  start: T
  children: (value: T, set: (value: T) => void) => ReactElement
  wide?: boolean
  title?: string
}) {
  const [value, setValue] = useState(start)
  const playing = use(ShownContext)?.playing
  const element = children(value, setValue)
  const [open] = element.type === Fragment ? statesWith(value, true) : []
  const opened = open === undefined ? undefined : children(open, setValue)
  if (playing)
    return (
      <Playground
        name={playing}
        element={element}
        opened={opened}
        reach={(prop, wanted) => {
          const next = statesWith(value, wanted).filter(
            (state) => targetProps(children(state, setValue), playing)?.[prop] === wanted,
          )
          for (const state of next.slice(0, 1)) setValue(state)
          return next.length > 0
        }}
        onReset={() => setValue(start)}
        wide={wide}
      />
    )
  return <Stage element={element} opened={opened} wide={wide} {...(title ? { title } : {})} />
}

export function Specimen({ name, children }: { name: ComponentName; children: ReactNode }) {
  const shown = use(ShownContext)
  const playing = useMemo(() => ({ name, bare: false, playing: name }), [name])
  if (shown?.name !== name) return null
  const [first, ...others] = elementsOf(children)
  if (shown.bare) return <EmbeddedScreen>{first}</EmbeddedScreen>
  if (!parts[name]) return <EmbeddedScreen>{children}</EmbeddedScreen>
  const several =
    first?.type === Show && childrenOf(first).filter((each) => isValidElement(each)).length > 1
  return (
    <EmbeddedScreen>
      <ShownContext value={playing}>{first}</ShownContext>
      {several && first ? cloneElement(first, { key: 'whole' }) : null}
      {others}
    </EmbeddedScreen>
  )
}
