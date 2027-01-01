import type { Config, Node, Schema, ValidationError } from '@markdoc/markdoc'

type AttributeType = 'string' | 'number' | 'boolean' | 'array' | 'object'
type AttributeRole = 'data' | 'text'

interface Attribute {
  readonly role: AttributeRole
  readonly type: AttributeType
  readonly required: boolean
}

type Attributes = Readonly<Record<string, Attribute>>

interface TagDeclaration {
  readonly block?: Attributes
  readonly inline?: Attributes
  readonly paired?: true
}

const data = (type: AttributeType): Attribute => ({ role: 'data', type, required: false })
const needed = (type: AttributeType): Attribute => ({ role: 'data', type, required: true })
const text = (required = false): Attribute => ({ role: 'text', type: 'string', required })

const STYLE = { style: data('object') }
const KEY = { key: data('string') }
const LISTEN = { listen: data('boolean') }

const TAGS = {
  staff: {
    block: {
      clef: needed('string'),
      notes: needed('string'),
      bass: data('string'),
      meter: data('string'),
      ...KEY,
      ...LISTEN,
      ...STYLE,
    },
  },
  chord: {
    block: {
      symbols: needed('array'),
      apart: data('boolean'),
      melody: data('string'),
      ...LISTEN,
      ...STYLE,
    },
    inline: { primary: needed('string') },
  },
  scale: { block: { root: needed('string'), scale: needed('string'), ...LISTEN, ...STYLE } },
  interval: { block: { root: needed('string'), interval: needed('string'), ...LISTEN, ...STYLE } },
  progression: {
    block: {
      numerals: needed('string'),
      key: needed('string'),
      size: data('string'),
      show: data('string'),
      ...LISTEN,
      ...STYLE,
    },
  },
  voicings: { block: { ...KEY, satb: data('boolean'), ...STYLE } },
  voicing: {
    block: {
      symbol: needed('string'),
      caption: data('string'),
      degrees: data('string'),
      hands: needed('string'),
    },
  },
  grid: { block: { quality: needed('string'), ...STYLE } },
  pattern: { block: { pattern: needed('string'), piece: needed('string'), ...STYLE } },
  steps: { block: STYLE },
  bullets: { block: STYLE },
  'grid-table': { block: STYLE },
  row: { block: {} },
  question: { block: STYLE },
  answer: {
    block: {
      chord: data('string'),
      notes: data('array'),
      rising: data('boolean'),
      falling: data('boolean'),
    },
  },
  image: { block: { src: needed('string'), alt: text(true), ...STYLE } },
  callout: { block: { rule: text(), ...STYLE } },
  link: {
    block: {
      title: text(true),
      opens: needed('string'),
      chord: data('string'),
      root: data('string'),
      scale: data('string'),
      show: data('string'),
      ...KEY,
      lesson: data('string'),
      numerals: data('string'),
      size: data('string'),
      from: data('string'),
      to: data('string'),
      chords: data('string'),
      piece: data('string'),
      pattern: data('string'),
      exercise: data('string'),
      quality: data('string'),
      kind: data('string'),
      trainer: data('string'),
      drill: data('string'),
      walk: data('string'),
      inversion: data('number'),
      ...STYLE,
    },
  },
  variants: { block: STYLE },
  variant: { block: { label: text(true), caption: text(true), text: text() } },
  takeaway: { block: STYLE },
  step: { block: { lesson: data('string'), chords: data('string'), scale: data('string') } },
  note: { inline: { primary: needed('string') } },
  ref: { inline: { kind: needed('string'), id: needed('string') }, paired: true },
} as const satisfies Readonly<Record<string, TagDeclaration>>

const TAG_DECLARATIONS: Readonly<Record<string, TagDeclaration>> = TAGS

const NODE_ATTRIBUTES: Readonly<Record<string, Attributes>> = {
  heading: { level: needed('number'), id: data('string'), ...STYLE },
  paragraph: { lead: data('boolean'), ...STYLE },
}

export interface TagSchema {
  readonly name: string
  readonly block: readonly string[]
  readonly inline: readonly string[]
  readonly required: readonly string[]
  readonly paired: boolean
}

export const TAG_SCHEMAS: readonly TagSchema[] = Object.entries(TAG_DECLARATIONS).map(
  ([name, { block = {}, inline = {}, paired }]) => ({
    name,
    block: Object.keys(block),
    inline: Object.keys(inline),
    required: Object.entries({ ...block, ...inline }).flatMap(([key, { required }]) =>
      required ? [key] : [],
    ),
    paired: paired === true,
  }),
)

export const FRONT_TEXTS: readonly string[] = ['title', 'summary', 'line', 'goal']

export function textAttributes(name: string, inline: boolean): readonly string[] {
  const declared = TAG_DECLARATIONS[name]
  const attributes = (inline ? declared?.inline : declared?.block) ?? {}
  return Object.entries(attributes).flatMap(([key, { role }]) => (role === 'text' ? [key] : []))
}

export const isPairedTag = (name: string): boolean => TAG_DECLARATIONS[name]?.paired === true

const TYPES = {
  string: 'String',
  number: 'Number',
  boolean: 'Boolean',
  array: 'Array',
  object: 'Object',
} as const

const schemaAttributes = (attributes: Attributes) =>
  Object.fromEntries(
    Object.entries(attributes).map(([key, { type }]) => [key, { type: TYPES[type] }]),
  )

const problem = (id: string, message: string): ValidationError => ({ id, level: 'error', message })

function placed(name: string, declared: TagDeclaration) {
  return (node: Node): ValidationError[] => {
    const attributes = node.inline ? declared.inline : declared.block
    if (!attributes)
      return [
        problem(
          'tag-placement',
          `'${name}' is not written ${node.inline ? 'in a line' : 'as a block'}`,
        ),
      ]
    const given = Object.keys(node.attributes)
    const elsewhere = { ...declared.block, ...declared.inline }
    const unknown = given.filter((key) => key in elsewhere && !(key in attributes))
    const missing = Object.entries(attributes).flatMap(([key, { required }]) =>
      required && !given.includes(key) ? [key] : [],
    )
    return [
      ...unknown.map((key) => problem('attribute-invalid', `Invalid attribute: '${key}'`)),
      ...missing.map((key) =>
        problem('attribute-missing-required', `Missing required attribute: '${key}'`),
      ),
    ]
  }
}

function tagSchema(name: string, declared: TagDeclaration): Schema {
  return {
    attributes: schemaAttributes({ ...declared.block, ...declared.inline }),
    selfClosing: declared.paired !== true && declared.inline !== undefined && !declared.block,
    validate: placed(name, declared),
  }
}

export const MARKDOC_CONFIG: Config = {
  tags: Object.fromEntries(
    Object.entries(TAG_DECLARATIONS).map(([name, declared]) => [name, tagSchema(name, declared)]),
  ),
  nodes: Object.fromEntries(
    Object.entries(NODE_ATTRIBUTES).map(([name, attributes]) => [
      name,
      { attributes: schemaAttributes(attributes) },
    ]),
  ),
}
