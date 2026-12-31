import { isRecord } from '@/shared/lib'

export type Value = string | number | boolean | undefined

export interface OptionShape {
  readonly name: string
  readonly type: string
  readonly required: boolean
  readonly preset?: string
  readonly values?: readonly (string | number)[]
}

interface Base {
  readonly name: string
}

export type Control = Base &
  (
    | {
        readonly kind: 'choice'
        readonly value: string | number | undefined
        readonly values: readonly (string | number)[]
        readonly optional: boolean
      }
    | { readonly kind: 'switch'; readonly value: boolean }
    | { readonly kind: 'number'; readonly value: number | undefined }
    | { readonly kind: 'text'; readonly value: string }
  )

const NOT_SHOWN = /^(id|key|screen|setting|describedBy|autoFocus)$|className$/i
const PICKED_FROM: Readonly<Record<string, string>> = { value: 'options' }
const PLAIN: readonly unknown[] = ['default', 'auto']
export const isPlain = (value: unknown) => PLAIN.includes(value)
const USUAL = [
  'auto',
  'default',
  'primary',
  'outline',
  'quiet',
  'ghost',
  'link',
  'destructive',
  'row',
  'small',
  'medium',
  'large',
]
const inUsualOrder = (values: readonly (string | number)[]) =>
  values.every((each) => USUAL.includes(String(each)))
    ? values.toSorted((a, b) => USUAL.indexOf(String(a)) - USUAL.indexOf(String(b)))
    : values
const ORDER = ['choice', 'switch', 'text', 'number'] as const

export function presetValue(preset: string | undefined): Value {
  if (preset === undefined) return undefined
  if (preset === 'true' || preset === 'false') return preset === 'true'
  const text = /^'(.*)'$/.exec(preset)?.[1]
  if (text !== undefined) return text
  return preset.trim() === '' || Number.isNaN(Number(preset)) ? undefined : Number(preset)
}

function offered(name: string, props: Readonly<Record<string, unknown>>) {
  const list = props[PICKED_FROM[name] ?? '']
  return Array.isArray(list)
    ? list.flatMap((each: unknown) =>
        isRecord(each) && (typeof each.value === 'string' || typeof each.value === 'number')
          ? [each.value]
          : [],
      )
    : undefined
}

function controlOf(option: OptionShape, given: unknown): Control | undefined {
  const { name, type, required, preset, values } = option
  const settled = presetValue(preset) ?? values?.find(isPlain)
  const value = given ?? settled
  if (values && (values.length > 1 || !required) && (Array.isArray(given) || !isRecord(given)))
    return {
      kind: 'choice',
      name,
      values: values.every((each) => typeof each === 'number')
        ? values.toSorted((a, b) => Number(a) - Number(b))
        : inUsualOrder(values),
      value: values.find((each) => each === value),
      optional: !required && settled === undefined && !(name in PICKED_FROM),
    }
  if (type === 'boolean' || type === 'true') return { kind: 'switch', name, value: value === true }
  if (type === 'number')
    return { kind: 'number', name, value: typeof value === 'number' ? value : undefined }
  if (type === 'string' || typeof given === 'string')
    return { kind: 'text', name, value: typeof value === 'string' ? value : '' }
  return undefined
}

export function controlsOf(
  options: readonly OptionShape[],
  props: Readonly<Record<string, unknown>>,
  hidden: readonly string[] = [],
): readonly Control[] {
  const controls = options
    .filter(({ name }) => !NOT_SHOWN.test(name) && !hidden.includes(name) && name !== 'children')
    .flatMap((option) => {
      const values = offered(option.name, props)
      return controlOf(values ? { ...option, values } : option, props[option.name]) ?? []
    })
  const words: readonly Control[] =
    typeof props.children === 'string' && !hidden.includes('children')
      ? [{ kind: 'text', name: 'children', value: props.children }]
      : []
  return [...words, ...controls].toSorted((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
}
