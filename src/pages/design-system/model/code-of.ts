import * as manageItems from '@/features/manage-items'
import * as progress from '@/features/progress'
import * as share from '@/features/share'
import * as collection from '@/widgets/collection'
import * as document from '@/widgets/document'
import * as playerSetup from '@/widgets/player-setup'
import * as library from '@/entities/library'
import * as playback from '@/features/playback'
import * as itemHead from '@/widgets/item-head'
import * as editScore from '@/features/edit-score'
import * as appNav from '@/widgets/app-nav'
import * as explorer from '@/widgets/explorer'
import * as player from '@/widgets/player'
import * as practiceDays from '@/widgets/practice-days'
import * as scorePanels from '@/widgets/score-panels'
import * as scoreView from '@/widgets/score-view'
import * as settingsScreen from '@/widgets/settings-screen'
import * as kit from '@piano/ui'
import * as button from '@piano/ui/primitives/button'
import * as checkbox from '@piano/ui/primitives/checkbox'
import * as dialog from '@piano/ui/primitives/dialog'
import * as input from '@piano/ui/primitives/input'
import * as inputGroup from '@piano/ui/primitives/input-group'
import * as kbd from '@piano/ui/primitives/kbd'
import * as slider from '@piano/ui/primitives/slider'
import * as switches from '@piano/ui/primitives/switch'
import * as textarea from '@piano/ui/primitives/textarea'
import * as toggle from '@piano/ui/primitives/toggle'
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'
import { isRecord } from '@/shared/lib'
import * as music from '@piano/ui/music'
import * as score from '@piano/ui/score'
import * as smufl from '@piano/ui/smufl'
import { midi, note, parseNumerals, pitchClass } from '@piano/music'
import { notate } from '@piano/music/notation'

const WIDTH = 80
const NOTHING = '() => {}'
const PITCH = 'pitch'
const PITCHED = [
  'keys',
  'range',
  'marks',
  'letters',
  'lit',
  'selected',
  'outlined',
  'wrong',
  'down',
]

interface Source {
  readonly name: string
  readonly from: string
}

const SOURCES = new Map<unknown, Source>(
  Object.entries({
    '@piano/music': { midi, note, parseNumerals, pitchClass },
    '@piano/music/notation': { notate },
    '@piano/ui/score': score,
    '@piano/ui/smufl': smufl,
    '@piano/ui/music': music,
    '@piano/ui/primitives/button': button,
    '@piano/ui/primitives/checkbox': checkbox,
    '@piano/ui/primitives/dialog': dialog,
    '@piano/ui/primitives/input': input,
    '@piano/ui/primitives/input-group': inputGroup,
    '@piano/ui/primitives/kbd': kbd,
    '@piano/ui/primitives/slider': slider,
    '@piano/ui/primitives/switch': switches,
    '@piano/ui/primitives/textarea': textarea,
    '@piano/ui/primitives/toggle': toggle,
    '@piano/ui': kit,
    '@/entities/library': library,
    '@/features/playback': playback,
    '@/features/manage-items': manageItems,
    '@/features/progress': progress,
    '@/features/share': share,
    '@/widgets/collection': collection,
    '@/widgets/document': document,
    '@/widgets/player-setup': playerSetup,
    '@/widgets/app-nav': appNav,
    '@/widgets/item-head': itemHead,
    '@/widgets/explorer': explorer,
    '@/widgets/player': player,
    '@/widgets/practice-days': practiceDays,
    '@/widgets/score-panels': scorePanels,
    '@/widgets/score-view': scoreView,
    '@/widgets/settings-screen': settingsScreen,
    '@/features/edit-score': editScore,
  }).flatMap(([from, module]) =>
    Object.entries(module).map(([name, value]): [unknown, Source] => [value, { name, from }]),
  ),
)

function sourceOf(type: unknown): Source | undefined {
  const known = SOURCES.get(type)
  if (known) return known
  const isPart = (typeof type === 'object' || typeof type === 'function') && type !== null
  return isPart && 'displayName' in type && typeof type.displayName === 'string'
    ? { name: type.displayName, from: 'lucide-react' }
    : undefined
}

const HOMES = new Map([...SOURCES.values()].map(({ name, from }) => [name, from]))

export function importLineOf(name: string): string | undefined {
  const from = HOMES.get(name)
  return from === undefined ? undefined : importOf([name], from)
}

export function nameOf(type: unknown): string {
  if (type === Fragment) return ''
  return typeof type === 'string' ? type : (sourceOf(type)?.name ?? 'Component')
}

const SETS: Readonly<Record<string, readonly string[]>> = {
  onChange: ['value', 'on'],
  onCheckedChange: ['checked'],
  onCommit: ['value'],
  onName: ['name'],
  onOpen: ['open'],
  onOpenChange: ['open'],
  onPressedChange: ['pressed'],
  onSort: ['sort'],
  onValue: ['value'],
  onValueChange: ['value'],
}

const FLIPS: Readonly<Record<string, readonly string[]>> = {
  onClick: ['playing', 'pressed'],
  onPlay: ['playing'],
  onPress: ['pressed'],
  onToggle: ['pressed', 'open'],
}

const MUSIC_ENTRY = '@piano/ui/music'
const STATE_TYPES: Readonly<Record<string, string>> = {
  TempoForm: 'TempoValue',
  TimeSignatureTiles: 'TimeSignatureValue',
  TimeSignatureWheels: 'TimeSignatureValue',
}

type Props = Readonly<Record<string, unknown>>
type Written = Readonly<Record<string, string>>

const propsOf = (element: ReactElement): Props => (isRecord(element.props) ? element.props : {})
const indented = (text: string) => text.replace(/^(?=.)/gm, '  ')
const quoted = (text: string) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
const isSeveral = (value: unknown) => isRecord(value) && Object.keys(value).length > 1

const isNode = (value: unknown): value is ReactNode =>
  ['string', 'number'].includes(typeof value) || Array.isArray(value) || isValidElement(value)

const insideOf = (props: Props): readonly ReactNode[] =>
  isNode(props.children) ? Children.toArray(props.children) : []

interface Spelled {
  readonly letter: string
  readonly accidental: number
}

const isSpelled = (value: object): value is Spelled =>
  'letter' in value && 'accidental' in value && Object.keys(value).length === 2

interface Words {
  readonly text: string
  readonly uses: readonly unknown[]
}

const words = new WeakMap<object, Words>()

export function written<F extends object>(run: F, text: string, ...uses: readonly unknown[]): F {
  words.set(run, { text, uses })
  return run
}

function printer() {
  const imports = new Map<string, Set<string>>()
  const states: string[] = []
  const taken = new Map<string, number>()
  const wired = new Map<Props, Written>()
  const close = () => undefined
  let opens = false

  const used = (type: unknown) => {
    const source = sourceOf(type)
    if (source) imports.set(source.from, (imports.get(source.from) ?? new Set()).add(source.name))
    return nameOf(type)
  }

  function keep(component: string, prop: string, value: unknown) {
    const count = (taken.get(prop) ?? 0) + 1
    taken.set(prop, count)
    const name = count === 1 ? prop : `${prop}${count}`
    const set = `set${name.charAt(0).toUpperCase()}${name.slice(1)}`
    imports.set('react', new Set(['useState']))
    const type = prop === 'value' ? STATE_TYPES[component] : undefined
    if (type) imports.get(MUSIC_ENTRY)?.add(`type ${type}`)
    const start = `const [${name}, ${set}] = useState${type ? `<${type}>` : ''}(`
    states.push(`${start}${valueOf(value, WIDTH, start.length + 1)})`)
    return { name, set }
  }

  function wire(component: string, props: Props): Written {
    const found = Object.keys(props).flatMap((handler): [string, string][] => {
      if (typeof props[handler] !== 'function') return []
      const isGiven = (prop: string) => props[prop] !== undefined
      const sets = SETS[handler]?.find(isGiven)
      const flips = FLIPS[handler]?.find(isGiven)
      const prop = sets ?? flips
      if (!prop) return []
      const { name, set } = keep(component, prop, props[prop])
      return [
        [prop, name],
        [handler, sets ? set : `() => ${set}(!${name})`],
      ]
    })
    return Object.fromEntries([...found, ...wireChosen(component, props)])
  }

  function wireChosen(component: string, { chosen, groups }: Props): [string, string][] {
    if (typeof chosen !== 'function' || !Array.isArray(groups)) return []
    const values = groups.flatMap((group: unknown) =>
      isRecord(group) && Array.isArray(group.options)
        ? group.options.map((option: unknown) => (isRecord(option) ? option.value : undefined))
        : [],
    )
    const { name, set } = keep(
      component,
      'chosen',
      values.find((value) => chosen(value) === true),
    )
    return [
      ['chosen', `(value) => value === ${name}`],
      ['onChoose', set],
    ]
  }

  function writtenOf(component: string, props: Props): Written {
    const written = wired.get(props) ?? wire(component, props)
    wired.set(props, written)
    return written
  }

  function wordsOf({ text, uses }: Words): string {
    for (const each of uses) used(each)
    return text
  }

  const spelledOf = ({ letter, accidental }: Spelled) =>
    `${used(note)}('${letter}'${accidental === 0 ? '' : `, ${accidental}`})`

  function functionOf(name: string, value: object, room: number): string {
    if (value === close) return 'close'
    const known = words.get(value)
    if (known) return wordsOf(known)
    if (sourceOf(value)) return used(value)
    if (name !== 'foot' || typeof value !== 'function') return NOTHING
    const drawn: unknown = value(close)
    if (!isValidElement(drawn)) return NOTHING
    const code = elementOf(drawn, room - 2)
    return code.includes('\n') ? `(close) => (\n${indented(code)}\n)` : `(close) => ${code}`
  }

  function valueOf(value: unknown, room: number, before = 0, name = ''): string {
    if (typeof value === 'string') return quoted(value)
    if (typeof value === 'number' && (name === PITCH || name === 'midi'))
      return `${used(midi)}(${value})`
    if (isValidElement(value)) return elementOf(value, room)
    if (typeof value === 'function') return functionOf(name, value, room)
    const known = typeof value === 'object' && value !== null ? words.get(value) : undefined
    if (known) return wordsOf(known)
    const inner = PITCHED.includes(name) ? PITCH : ''
    if (value instanceof Set) return `new Set(${valueOf([...value], room, before, name)})`
    if (value instanceof Map) {
      const rows = [...value].map(
        ([key, each]: [unknown, unknown]) =>
          `  [${valueOf(key, Infinity, 0, inner)}, ${valueOf(each, room - 4)}],`,
      )
      return `new Map([\n${rows.join('\n')}\n])`
    }
    if (Array.isArray(value)) {
      if (inner && value.every((each) => typeof each === 'number'))
        return `[${value.join(', ')}].map(${used(midi)})`
      const flat = `[${value.map((each) => valueOf(each, Infinity)).join(', ')}]`
      const isTable = value.length > 1 && value.every(isSeveral)
      if (before + flat.length <= room && !isTable) return flat
      return `[\n${value.map((each) => indented(`${valueOf(each, room - 2, 1)},`)).join('\n')}\n]`
    }
    if (!isRecord(value)) return String(value)
    if ('$$typeof' in value) return used(value)
    if (isSpelled(value)) return spelledOf(value)
    const entries = Object.entries(value)
    const pair = ([key, each]: [string, unknown], width: number) =>
      `${key}: ${valueOf(each, width, key.length + 3, inner || key)}`
    const flat = `{ ${entries.map((each) => pair(each, Infinity)).join(', ')} }`
    if (before + flat.length <= room && !flat.includes('\n')) return flat
    return `{\n${entries.map((each) => indented(`${pair(each, room - 2)},`)).join('\n')}\n}`
  }

  function propOf(name: string, value: unknown, written: string | undefined, room: number) {
    if (written !== undefined) return `${name}={${written}}`
    if (value === true) return name
    if (typeof value === 'string' && !value.includes('"')) return `${name}="${value}"`
    const code = valueOf(value, room, name.length + 3, name)
    return isValidElement(value) && code.includes('\n')
      ? `${name}={\n${indented(code)}\n}`
      : `${name}={${code}}`
  }

  function childOf(child: ReactNode, room: number): string {
    if (isValidElement(child)) return elementOf(child, room)
    const text = String(child)
    return /[{}<>]/.test(text) ? `{${quoted(text)}}` : text
  }

  function elementOf(element: ReactElement, room: number): string {
    const props = propsOf(element)
    const name = used(element.type)
    const own = writtenOf(name, props)
    const opener: Written =
      opens && element.type === button.Button ? { onClick: '() => setOpen(true)' } : {}
    const given = Object.entries(props).filter(
      ([prop, value]) => prop !== 'children' && value !== undefined,
    )
    const parts = (width: number) =>
      given.map(([prop, value]) =>
        propOf(prop, value, prop in opener ? opener[prop] : own[prop], width),
      )
    const inline = [name, ...parts(Infinity)].join(' ')
    const inside = insideOf(props)
    const drawn =
      typeof props.children === 'function' ? functionOf('children', props.children, room - 2) : ''
    const ending = inside.length > 0 ? 2 : 5
    const wraps = inline.length + ending > room || inline.includes('\n')
    const open =
      wraps && given.length > 0 ? `${name}\n${indented(parts(room - 2).join('\n'))}\n` : inline
    if (drawn) return `<${open}>\n${indented(`{${drawn}}`)}\n</${name}>`
    if (inside.length === 0) return wraps ? `<${open}/>` : `<${open} />`
    const body = inside.map((child) => childOf(child, room - 2)).join('\n')
    const line = `<${open}>${body}</${name}>`
    const isShort = inside.length === 1 && !line.includes('\n') && line.length <= room
    return isShort && !isValidElement(inside[0]) ? line : `<${open}>\n${indented(body)}\n</${name}>`
  }

  return (elements: readonly ReactElement[]): string => {
    const drawn = elements
      .map((element) => {
        opens =
          element.type === Fragment &&
          insideOf(propsOf(element)).some(
            (child) => isValidElement(child) && 'onOpenChange' in propsOf(child),
          )
        return elementOf(element, WIDTH)
      })
      .join('\n')
    const lines = [...imports]
      .toSorted(([a], [b]) => rankOf(a) - rankOf(b) || a.localeCompare(b))
      .map(([from, names]) => importOf([...names].toSorted(), from))
    return [lines.join('\n'), states.join('\n'), drawn].filter(Boolean).join('\n\n')
  }
}

const FIRST = ['react', 'lucide-react']

const rankOf = (from: string) => (FIRST.includes(from) ? FIRST.indexOf(from) : FIRST.length)

function importOf(names: readonly string[], from: string): string {
  const flat = `import { ${names.join(', ')} } from '${from}'`
  return flat.length <= WIDTH
    ? flat
    : `import {\n${names.map((name) => `  ${name},`).join('\n')}\n} from '${from}'`
}

export const codeOf = (...elements: readonly ReactElement[]): string => printer()(elements)
