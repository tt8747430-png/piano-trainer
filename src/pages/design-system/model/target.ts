import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { isRecord } from '@/shared/lib'
import { nameOf } from './code-of'

type Props = Readonly<Record<string, unknown>>
type Change = (element: ReactElement, props: Props) => ReactElement

const propsOf = (element: ReactElement): Props => (isRecord(element.props) ? element.props : {})

export function changeTarget(
  element: ReactElement,
  name: string,
  change: Change,
): ReactElement | undefined {
  const props = propsOf(element)
  if (nameOf(element.type) === name) return change(element, props)
  for (const [prop, value] of Object.entries(props)) {
    if (prop === 'children' || !isValidElement(value)) continue
    const changed = changeTarget(value, name, change)
    if (changed) return cloneElement(element, { [prop]: changed })
  }
  if (typeof props.children === 'function') return undefined
  const inside = nodesOf(props.children)
  for (const [at, child] of inside.entries()) {
    const changed = isValidElement(child) ? changeTarget(child, name, change) : undefined
    if (changed) return cloneElement(element, {}, ...inside.with(at, changed))
  }
  return undefined
}

const isNodes = (value: unknown): value is ReactNode =>
  typeof value === 'string' || Array.isArray(value) || isValidElement(value)

const nodesOf = (value: unknown): ReactNode[] => (isNodes(value) ? Children.toArray(value) : [])

export const childrenOf = (element: ReactElement): readonly ReactNode[] =>
  nodesOf(propsOf(element).children)

export function targetProps(element: ReactElement, name: string): Props | undefined {
  let found: Props | undefined
  changeTarget(element, name, (target, props) => {
    found = props
    return target
  })
  return found
}

const alike = <T>(value: T, other: unknown): other is T => typeof value === typeof other

export function statesWith<T>(state: T, wanted: unknown): readonly T[] {
  if (!isRecord(state)) return alike(state, wanted) ? [wanted] : []
  return Object.entries(state).flatMap(([key, value]) => {
    const next: unknown = { ...state, [key]: wanted }
    return alike(value, wanted) && alike(state, next) ? [next] : []
  })
}
