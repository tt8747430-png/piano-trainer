import * as kit from '@piano/ui'
import * as button from '@piano/ui/primitives/button'
import * as checkbox from '@piano/ui/primitives/checkbox'
import * as input from '@piano/ui/primitives/input'
import * as inputGroup from '@piano/ui/primitives/input-group'
import * as kbd from '@piano/ui/primitives/kbd'
import * as slider from '@piano/ui/primitives/slider'
import * as switches from '@piano/ui/primitives/switch'
import * as textarea from '@piano/ui/primitives/textarea'
import * as toggle from '@piano/ui/primitives/toggle'
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'
import { isRecord } from '@/shared/lib'
import * as music from '@/shared/ui'

const WIDTH = 80

const NAMES = new Map<unknown, string>(
  [
    kit,
    button,
    checkbox,
    input,
    inputGroup,
    kbd,
    slider,
    switches,
    textarea,
    toggle,
    music,
  ].flatMap((module) =>
    Object.entries(module).map(([name, value]): [unknown, string] => [value, name]),
  ),
)

const indented = (text: string) => text.replace(/^(?=.)/gm, '  ')

export function nameOf(type: unknown, unnamed = 'Component'): string {
  if (type === Fragment) return ''
  if (typeof type === 'string') return type
  const named =
    (typeof type === 'object' || typeof type === 'function') && type && 'displayName' in type
      ? type.displayName
      : undefined
  return NAMES.get(type) ?? (typeof named === 'string' ? named : unnamed)
}

function valueCode(name: string, value: unknown): string {
  if (typeof value === 'string') return `'${value.replaceAll("'", "\\'")}'`
  if (isValidElement(value)) return codeOf(value)
  if (typeof value === 'function')
    return name.startsWith('on') ? (NAMES.get(value) ?? name) : nameOf(value, name)
  if (Array.isArray(value)) return `[${value.map((each) => valueCode(name, each)).join(', ')}]`
  if (isRecord(value)) {
    if ('$$typeof' in value) return nameOf(value)
    return `{ ${Object.entries(value)
      .map(([key, each]) => `${key}: ${valueCode(key, each)}`)
      .join(', ')} }`
  }
  return String(value)
}

function propCode(name: string, value: unknown): string {
  if (value === true) return name
  if (typeof value === 'string') return `${name}="${value}"`
  return `${name}={${valueCode(name, value)}}`
}

const childCode = (child: ReactNode): string =>
  isValidElement(child) ? codeOf(child) : String(child)

export function codeOf(element: ReactElement): string {
  const name = nameOf(element.type)
  const { children, ...props } = isRecord(element.props) ? element.props : {}
  const parts = Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([prop, value]) => propCode(prop, value))
  const inline = [name, ...parts].join(' ')
  const wraps = inline.length > WIDTH || inline.includes('\n')
  const open = wraps ? `${name}\n${indented(parts.join('\n'))}\n` : inline
  if (typeof children === 'function')
    return `<${open}>\n  {${valueCode('children', children)}}\n</${name}>`
  const inside = Children.toArray(Array.isArray(children) ? children : [children].filter(isNode))
  if (inside.length === 0) return wraps ? `<${open}/>` : `<${open} />`
  const only = inside.length === 1 && !isValidElement(inside[0])
  const body = inside.map(childCode).join('\n')
  return only && !wraps ? `<${open}>${body}</${name}>` : `<${open}>\n${indented(body)}\n</${name}>`
}

function isNode(value: unknown): value is ReactNode {
  return value === null || ['string', 'number'].includes(typeof value) || isValidElement(value)
}
