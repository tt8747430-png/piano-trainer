import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Toggle } from '@base-ui/react/toggle'
import { Check } from 'lucide-react'
import { use, useId, type ReactNode } from 'react'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { cn } from './lib/cn'
import { WHY_OFF_HOOK } from './lib/dom-hooks'
import { optionName, type Option, type OptionValue } from './option'
import { GroundContext, useRowSurface, type RowSurface } from './row-surface'
import { Field } from './Field'
import { ToolbarItem } from './primitives/toolbar'

type ChoiceLook = 'segments' | 'chips' | 'tiles' | 'swatches' | 'rows'

const MOST_SEGMENTS = 4

type ChoiceBase<V extends OptionValue> = {
  readonly label: string
  readonly options: readonly Option<V>[]
  readonly reason?: string | undefined
  readonly className?: string
  readonly setting?: string
} & (
  | { readonly field: true; readonly info?: ReactNode }
  | { readonly field?: false; readonly info?: undefined }
)

interface TileLook<V extends OptionValue> {
  readonly look: 'tiles'
  readonly columns?: keyof typeof COLUMNS
  readonly tile?: (option: Option<V>, chosen: boolean) => ReactNode
}

interface PlainLook<Look extends ChoiceLook> {
  readonly look?: Look
  readonly columns?: undefined
  readonly tile?: undefined
}

type OneChoice<V extends OptionValue> = ChoiceBase<V> & {
  readonly multiple?: false
  readonly value: V | null
  readonly onChange: (value: V) => void
} & (TileLook<V> | PlainLook<ChoiceLook>)

type ManyChoice<V extends OptionValue> = ChoiceBase<V> & {
  readonly multiple: true
  readonly value: readonly V[]
  readonly onChange: (value: V[]) => void
} & (TileLook<V> | PlainLook<'chips'>)

type ChoiceProps<V extends OptionValue> = OneChoice<V> | ManyChoice<V>

const COLUMNS = {
  3: 'grid-cols-3 large-text:grid-cols-1',
  4: 'grid-cols-4 narrow-phone:grid-cols-2',
  6: 'grid-cols-6',
} as const

const ITEM: Record<ChoiceLook, string> = {
  segments:
    'inline-flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-inner px-3 py-1 text-center text-sm leading-tight font-medium whitespace-nowrap text-foreground reacts narrow-phone:px-1 data-checked:chosen-look',
  chips:
    'inline-flex min-h-11 max-w-full min-w-11 shrink-0 items-center justify-center large-text:text-[6.5vw] rounded-control gap-2 bg-card px-4 py-1 text-start text-sm leading-tight font-medium text-foreground line-in reacts aria-pressed:chosen-look data-checked:chosen-look data-[empty]:not-data-checked:not-aria-pressed:opacity-45',
  tiles: 'group min-w-0 rounded-control bg-card text-foreground ring-1 ring-border reacts',
  swatches:
    'group/swatch grid size-12 forced-color-adjust-none place-items-center rounded-control reacts ring-offset-2 ring-offset-card data-checked:ring-2 data-checked:ring-chosen-edge [&_svg]:size-5',
  rows: 'flex min-h-12 w-full items-center gap-3 py-2 ps-4 pe-3 text-left text-base text-foreground reacts data-checked:chosen-row',
}

const GROUP: Record<ChoiceLook, string> = {
  segments: 'grid w-full rounded-control bg-muted p-1',
  chips: 'flex flex-wrap gap-2',
  tiles: 'grid gap-2',
  swatches: 'flex flex-wrap gap-2',
  rows: 'flex flex-col',
}

const IN_BAR: ReadonlySet<ButtonPlace> = new Set(['tools', 'player-laptop'])
const SEGMENTS_IN_BAR = '*:min-h-8 pointer-coarse:*:min-h-9'

const FOUR_OR_TWO =
  'grid-cols-[repeat(auto-fit,minmax(max(25%-2px,min(50%-2px,(42rem-100%)*999)),1fr))]'

const lettersOf = ({ face, label }: Option<OptionValue>) =>
  typeof face === 'object' ? 1 : label.length

const HALF_ROW = 10
const THREE_IN_A_PANEL = 26

function segmentedGrid(options: readonly Option<OptionValue>[]): string {
  const letters = options.reduce((sum, option) => sum + lettersOf(option), 0)
  const longest = Math.max(...options.map(lettersOf))
  const pairs = longest > HALF_ROW ? 'large-text:grid-cols-1' : 'large-text:grid-cols-2'
  if (options.length > 5) return 'grid-cols-4'
  if (options.length === 5 && letters > 20)
    return 'grid-cols-6 *:col-span-2 *:nth-last-[-n+2]:col-span-3 large-text:*:col-span-3 large-text:*:last:col-span-6'
  if (options.length === 4 && letters > 30) return cn(FOUR_OR_TWO, pairs)
  return cn(
    'auto-cols-[minmax(max-content,1fr)] grid-flow-col',
    options.length === 4 && ['large-text:grid-flow-row', pairs],
    options.length === 3 && letters > THREE_IN_A_PANEL && '*:px-1',
    options.length < 4 && options.length * longest > 18 && 'large-text:grid-flow-row',
  )
}

const lookOf = <V extends OptionValue>({ look, multiple, options }: ChoiceProps<V>): ChoiceLook =>
  look ?? (multiple || options.length > MOST_SEGMENTS ? 'chips' : 'segments')

const whyOff = <V extends OptionValue>({ reason }: ChoiceProps<V>, option: Option<V>) =>
  option.reason ?? reason

function reasonsUnder<V extends OptionValue>(props: ChoiceProps<V>): string | undefined {
  if (props.reason !== undefined) return props.reason
  if (lookOf(props) === 'rows') return undefined
  const off = new Map<string, string[]>()
  for (const { reason, label } of props.options)
    if (reason !== undefined) off.set(reason, [...(off.get(reason) ?? []), label])
  return [...off].map(([reason, labels]) => `${labels.join(', ')}: ${reason}`).join('\n')
}

function hoverText(option: Option<OptionValue>): string | undefined {
  if (option.swatch !== undefined) return option.label
  return option.face === undefined
    ? undefined
    : (option.detail ?? optionName(option) ?? option.label)
}

const BESIDE_ITS_WORDS = 'text-sm font-normal text-muted-foreground'

const writesDetail = <V extends OptionValue>(
  { tile }: ChoiceProps<V>,
  look: ChoiceLook,
  option: Option<V>,
) => {
  if (look === 'segments') return option.face === undefined
  return look === 'rows' || (look === 'tiles' && !tile)
}

function Face<V extends OptionValue>({
  option,
  look,
  chosen,
  tile,
  children,
}: {
  option: Option<V>
  look: ChoiceLook
  chosen: boolean
  tile: ChoiceProps<V>['tile']
  children: ReactNode
}) {
  if (tile)
    return (
      <>
        {tile(option, chosen)}
        {children}
      </>
    )
  switch (look) {
    case 'chips':
      return (
        <>
          {option.icon}
          <span className="min-w-0 text-pretty wrap-break-word">{option.face ?? option.label}</span>
          {option.count === undefined ? null : (
            <>
              {' '}
              <span className="font-medium text-muted-foreground tabular-nums">{option.count}</span>
            </>
          )}
          {children}
        </>
      )
    case 'swatches':
      return (
        <>
          <Check aria-hidden className="invisible group-data-checked/swatch:visible" />
          {children}
        </>
      )
    case 'rows':
      return (
        <>
          {option.icon === undefined ? null : (
            <span aria-hidden className="flex shrink-0 [&_svg]:size-5">
              {option.icon}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-pretty">{option.face ?? option.label}</span>
            {children}
          </span>
          {chosen ? (
            <Check aria-hidden className="size-5.5 shrink-0 text-chosen-edge" strokeWidth={2.5} />
          ) : null}
        </>
      )
    default:
      return (
        <>
          {option.icon}
          <span>{option.face ?? option.label}</span>
          {children}
        </>
      )
  }
}

function itemClass<V extends OptionValue>(
  { tile }: ChoiceProps<V>,
  look: ChoiceLook,
  option: Option<V>,
): string {
  return cn(
    'cursor-default select-none focus-visible:-outline-offset-3 data-disabled:opacity-50',
    ITEM[look],
    look === 'tiles' &&
      !tile &&
      'flex min-h-11 flex-col items-center gap-2 p-2 text-center text-sm leading-tight font-medium text-balance',
    look === 'tiles' && !tile && option.icon === undefined && 'justify-center',
    look === 'tiles' &&
      (tile
        ? 'aria-checked:chosen-picture aria-pressed:chosen-picture'
        : 'aria-checked:chosen-look aria-pressed:chosen-look'),
    look === 'swatches' && option.swatch,
    look === 'rows' &&
      option.reason &&
      'data-disabled:text-muted-foreground data-disabled:opacity-100',
  )
}

function itemName(look: ChoiceLook, option: Option<OptionValue>): string | undefined {
  if (look !== 'segments' && look !== 'chips') return optionName(option) ?? option.label
  return (
    optionName(option) ??
    ((option.detail || option.face) && look === 'segments' ? option.label : undefined)
  )
}

function itemOf<V extends OptionValue>(
  props: ChoiceProps<V>,
  option: Option<V>,
  chosen: boolean,
  id: string,
) {
  const look = lookOf(props)
  const { detail } = option
  const reason = whyOff(props, option)
  const tapSaysWhy = reason !== undefined && !props.field && look !== 'rows'
  const said = [
    { id: `${id}-why`, words: reason, written: look === 'rows' },
    { id: `${id}-detail`, words: detail, written: writesDetail(props, look, option) },
  ].filter(({ words }) => words)
  return {
    'aria-label': itemName(look, option),
    'aria-describedby': said.map((each) => each.id).join(' ') || undefined,
    title: tapSaysWhy ? reason : reason === undefined ? hoverText(option) : undefined,
    ...WHY_OFF_HOOK.when(tapSaysWhy),
    'data-empty': option.count === 0 ? '' : undefined,
    className: itemClass(props, look, option),
    children: (
      <Face option={option} look={look} chosen={chosen} tile={props.tile}>
        {said.map(({ id: own, words, written }) => (
          <span key={own} id={own} hidden={!written} className={BESIDE_ITS_WORDS}>
            {words}
          </span>
        ))}
      </Face>
    ),
  }
}

const ROWS_ON: Record<RowSurface, string> = {
  page: 'card overflow-hidden has-focus-visible:overflow-visible rows-line rows-corners [--line-inset:--spacing(4)]',
  card: 'rows-line',
  panel: 'rows-line',
  columns: 'rows-line',
  band: 'gap-0.5 *:rounded-control *:ps-3 *:pe-2',
}

function useChoiceSurface() {
  const surface = useRowSurface()
  const popped = use(GroundContext) === 'popover' && surface === 'page'
  const inBar = IN_BAR.has(use(ButtonPlaceContext))
  return { surface: popped ? ('band' as const) : surface, out: popped, inBar }
}

function groupClass<V extends OptionValue>(
  props: ChoiceProps<V>,
  { surface, out, inBar }: ReturnType<typeof useChoiceSurface>,
): string {
  const look = lookOf(props)
  return cn(
    GROUP[look],
    look === 'segments' && segmentedGrid(props.options),
    look === 'segments' && inBar && SEGMENTS_IN_BAR,
    props.columns !== undefined && COLUMNS[props.columns],
    look === 'rows' && ROWS_ON[surface],
    look === 'rows' && out && '-mx-3',
    props.className,
  )
}

function OneOf<V extends OptionValue>(props: OneChoice<V>) {
  const id = useId()
  const ground = useChoiceSurface()
  return (
    <RadioGroup
      aria-label={props.label}
      data-setting={props.field ? undefined : props.setting}
      value={props.value}
      onValueChange={(next) => {
        const picked = props.options.find((option) => option.value === next)
        if (picked && picked.value !== props.value) props.onChange(picked.value)
      }}
      className={groupClass(props, ground)}
    >
      {props.options.map((option, index) => (
        <Radio.Root
          key={String(option.value)}
          value={option.value}
          disabled={whyOff(props, option) !== undefined}
          {...itemOf(props, option, option.value === props.value, `${id}-${index}`)}
        />
      ))}
    </RadioGroup>
  )
}

function ManyOf<V extends OptionValue>(props: ManyChoice<V>) {
  const id = useId()
  const ground = useChoiceSurface()
  return (
    <div
      role="group"
      aria-label={props.label}
      data-setting={props.field ? undefined : props.setting}
      className={groupClass(props, ground)}
    >
      {props.options.map((option, index) => {
        const on = props.value.includes(option.value)
        const off = whyOff(props, option) !== undefined
        return (
          <ToolbarItem key={String(option.value)}>
            <Toggle
              pressed={on}
              aria-disabled={off || undefined}
              data-disabled={off ? '' : undefined}
              onPressedChange={(next) => {
                if (off) return
                props.onChange(
                  props.options
                    .filter((each) =>
                      each.value === option.value ? next : props.value.includes(each.value),
                    )
                    .map((each) => each.value),
                )
              }}
              {...itemOf(props, option, on, `${id}-${index}`)}
            />
          </ToolbarItem>
        )
      })}
    </div>
  )
}

const BESIDE_WHERE_IT_FITS =
  'flex-row flex-wrap items-center gap-x-4 *:first:grow *:nth-2:max-w-100 *:nth-2:grow-999 *:nth-2:basis-80 *:nth-3:basis-full'

export function Choice<V extends OptionValue>(props: ChoiceProps<V>) {
  const inRows = useRowSurface() !== 'page'
  const choice = props.multiple ? <ManyOf {...props} /> : <OneOf {...props} />
  if (!props.field) return choice
  return (
    <Field
      label={props.label}
      info={props.info}
      note={reasonsUnder(props)}
      setting={props.setting}
      className={inRows && lookOf(props) === 'segments' ? BESIDE_WHERE_IT_FITS : ''}
    >
      {choice}
    </Field>
  )
}
