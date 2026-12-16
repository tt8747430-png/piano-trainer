type DataAttribute = `data-${string}`

export interface DataHook<Value extends string | number> {
  readonly attribute: DataAttribute
  readonly any: string
  readonly is: (value: Value) => string
  readonly on: (value?: Value) => Readonly<Record<DataAttribute, string>>
  readonly when: (shown: boolean) => Readonly<Record<DataAttribute, string>>
  readonly read: (element: Element | null | undefined) => string | null
}

export function dataHook<Value extends string | number = string>(name: string): DataHook<Value> {
  const attribute: DataAttribute = `data-${name}`
  const on = (value?: Value) => ({ [attribute]: value === undefined ? '' : String(value) })
  return {
    attribute,
    any: `[${attribute}]`,
    is: (value) => `[${attribute}="${value}"]`,
    on,
    when: (shown) => (shown ? on() : {}),
    read: (element) => element?.getAttribute(attribute) ?? null,
  }
}
