import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Toggle } from '@base-ui/react/toggle'
import { Check } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { optionName, type Option, type OptionValue } from './option'
import { useRowSurface } from './row-surface'
import { Field } from './Field'
import { ToolbarItem } from './primitives/toolbar'

type ChoiceLook = 'segments' | 'chips' | 'tiles' | 'swatches' | 'rows'

const MOST_SEGMENTS = 4

interface ChoiceBase<V extends OptionValue> {
  readonly look?: ChoiceLook
  readonly label: string
  readonly options: readonly Option<V>[]
  readonly disabled?: boolean
  readonly className?: string
  readonly field?: boolean
  readonly setting?: string
  readonly info?: ReactNode
  readonly columns?: 2 | 3 | 4 | 6 | 7
  readonly tile?: (option: Option<V>, chosen: boolean) => ReactNode
}

interface OneChoice<V extends OptionValue> extends ChoiceBase<V> {
  readonly multiple?: false
  readonly value: V | null
  readonly onChange: (value: V) => void
}

interface ManyChoice<V extends OptionValue> extends ChoiceBase<V> {
  readonly multiple: true
  readonly value: readonly V[]
  readonly onChange: (value: V[]) => void
}

type ChoiceProps<V extends OptionValue> = OneChoice<V> | ManyChoice<V>

const COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4 narrow-phone:grid-cols-2',
  6: 'grid-cols-6',
  7: 'grid-cols-7',
} as const

const ITEM: Record<ChoiceLook, string> = {
  segments:
    'inline-flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-inner px-3 py-1 text-center text-sm leading-tight font-medium whitespace-nowrap text-foreground reacts narrow-phone:px-1 data-checked:chosen-look',
  chips:
    'inline-flex h-11 max-w-full min-w-11 shrink-0 items-center justify-center large-text:text-[6.5vw] rounded-control gap-2 bg-card px-4 text-sm font-medium text-foreground line-in reacts aria-pressed:chosen-look data-checked:chosen-look data-[empty]:not-data-checked:opacity-45',
  tiles:
    'group min-w-0 rounded-control bg-card text-foreground ring-1 ring-border reacts aria-checked:chosen-look aria-pressed:chosen-look',
  swatches:
    'group/swatch grid size-12 place-items-center rounded-control reacts ring-offset-2 ring-offset-card data-checked:ring-2 data-checked:ring-chosen-edge [&_svg]:size-5',
  rows: 'flex min-h-12 w-full items-center gap-3 py-2 ps-4 pe-3 text-left text-base text-foreground reacts data-checked:bg-chosen data-checked:text-chosen-foreground',
}

const GROUP: Record<ChoiceLook, string> = {
  segments: 'grid w-full rounded-control bg-muted p-1',
  chips: 'flex flex-wrap gap-2',
  tiles: 'grid gap-2',
  swatches: 'flex flex-wrap gap-2',
  rows: 'flex flex-col',
}

const FOUR_OR_TWO =
  'grid-cols-[repeat(auto-fit,minmax(max(25%-2px,min(50%-2px,(42rem-100%)*999)),1fr))]'

const lettersOf = ({ face, label }: Option<OptionValue>) =>
  typeof face === 'object' ? 1 : label.length

function segmentedGrid(options: readonly Option<OptionValue>[]): string {
  const letters = options.reduce((sum, option) => sum + lettersOf(option), 0)
  const widest = options.length * Math.max(...options.map(lettersOf))
  if (options.length > 5) return 'grid-cols-4'
  if (options.length === 5 && letters > 20)
    return 'grid-cols-6 *:col-span-2 *:nth-last-[-n+2]:col-span-3 large-text:*:col-span-3 large-text:*:last:col-span-6'
  if (options.length === 4 && letters > 30) return FOUR_OR_TWO
  return cn(
    'auto-cols-[minmax(max-content,1fr)] grid-flow-col',
    options.length === 4 && 'large-text:grid-flow-row large-text:grid-cols-2',
    options.length < 4 && widest > 18 && 'large-text:grid-flow-row',
  )
}

const lookOf = <V extends OptionValue>(props: ChoiceBase<V>, few: ChoiceLook): ChoiceLook =>
  props.look ?? (props.options.length > MOST_SEGMENTS ? 'chips' : few)

function drawnAsSign(look: ChoiceLook, option: Option<OptionValue>): boolean {
  return look === 'segments' && option.face !== undefined
}

function hoverText(option: Option<OptionValue>): string | undefined {
  if (option.reason !== undefined) return option.reason
  if (option.swatch !== undefined) return option.label
  return option.face === undefined
    ? undefined
    : (option.detail ?? optionName(option) ?? option.label)
}

function Face<V extends OptionValue>({
  option,
  look,
  chosen,
  id,
  tile,
}: {
  option: Option<V>
  look: ChoiceLook
  chosen: boolean
  id: string
  tile: ChoiceBase<V>['tile']
}) {
  if (tile) return tile(option, chosen)
  const detail =
    option.detail && !drawnAsSign(look, option) ? (
      <span id={`${id}-detail`} className="text-sm font-normal text-muted-foreground">
        {option.detail}
      </span>
    ) : null
  const why = option.reason ? (
    <span id={`${id}-why`} hidden>
      {option.reason}
    </span>
  ) : null
  if (look === 'chips')
    return (
      <>
        {option.icon}
        <span className="truncate">{option.face ?? option.label}</span>
        {option.count === undefined ? null : (
          <>
            {' '}
            <span className="font-medium text-muted-foreground tabular-nums">{option.count}</span>
          </>
        )}
        {why}
      </>
    )
  if (look === 'swatches')
    return (
      <>
        {option.icon ?? (
          <Check aria-hidden className="invisible group-data-checked/swatch:visible" />
        )}
        {why}
      </>
    )
  if (look === 'rows')
    return (
      <>
        {option.icon === undefined ? null : (
          <span aria-hidden className="flex shrink-0 [&_svg]:size-5">
            {option.icon}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-pretty">{option.face ?? option.label}</span>
          {detail}
        </span>
        {chosen ? (
          <Check aria-hidden className="size-5.5 shrink-0 text-chosen-edge" strokeWidth={2.5} />
        ) : null}
        {why}
      </>
    )
  return (
    <>
      {option.icon}
      <span>{option.face ?? option.label}</span>
      {detail}
      {why}
    </>
  )
}

function itemClass<V extends OptionValue>(props: ChoiceBase<V>, option: Option<V>): string {
  const look = lookOf(props, 'segments')
  return cn(
    'cursor-default select-none focus-visible:-outline-offset-3 data-disabled:opacity-50',
    ITEM[look],
    look === 'chips' &&
      'large-text:h-auto large-text:min-h-11 large-text:py-1 large-text:text-start large-text:whitespace-normal large-text:[&>.truncate]:whitespace-normal',
    look === 'tiles' &&
      !props.tile &&
      'flex min-h-11 flex-col items-center gap-2 p-2 text-center text-sm leading-tight font-medium text-pretty',
    look === 'tiles' && !props.tile && option.icon === undefined && 'justify-center',
    look === 'swatches' && option.swatch,
  )
}

function described(id: string, look: ChoiceLook, option: Option<OptionValue>): string | undefined {
  const detail = option.detail && look !== 'chips' && !drawnAsSign(look, option)
  return (
    [option.reason ? `${id}-why` : undefined, detail ? `${id}-detail` : undefined]
      .filter(Boolean)
      .join(' ') || undefined
  )
}

function itemName(look: ChoiceLook, option: Option<OptionValue>): string | undefined {
  if (look === 'tiles' || look === 'swatches') return optionName(option) ?? option.label
  return (
    optionName(option) ??
    ((option.detail || option.face) && look === 'segments' ? option.label : undefined)
  )
}

function groupClass<V extends OptionValue>(props: ChoiceBase<V>, flush: boolean): string {
  const look = lookOf(props, 'segments')
  return cn(
    GROUP[look],
    look === 'segments' && segmentedGrid(props.options),
    look === 'tiles' && props.columns !== undefined && COLUMNS[props.columns],
    look === 'rows' &&
      !flush &&
      'card overflow-hidden has-focus-visible:overflow-visible rows-line',
    look === 'rows' && flush && 'rows-line',
    props.className,
  )
}

function OneOf<V extends OptionValue>(props: OneChoice<V>) {
  const id = useId()
  const look = lookOf(props, 'segments')
  const flush = useRowSurface() !== 'page'
  const radio = (option: Option<V>, index: number) => {
    const chosen = option.value === props.value
    const own = `${id}-${index}`
    return (
      <Radio.Root
        key={String(option.value)}
        value={option.value}
        aria-label={itemName(look, option)}
        aria-describedby={described(own, look, option)}
        title={hoverText(option)}
        disabled={option.reason !== undefined}
        data-empty={option.count === 0 ? '' : undefined}
        className={itemClass(props, option)}
      >
        <Face option={option} look={look} chosen={chosen} id={own} tile={props.tile} />
      </Radio.Root>
    )
  }
  return (
    <RadioGroup
      aria-label={props.label}
      data-setting={props.field ? undefined : props.setting}
      value={props.value}
      disabled={props.disabled ?? false}
      onValueChange={(next) => {
        const picked = props.options.find((option) => option.value === next)
        if (picked && picked.value !== props.value) props.onChange(picked.value)
      }}
      className={groupClass(props, flush)}
    >
      {props.options.map(radio)}
    </RadioGroup>
  )
}

function ManyOf<V extends OptionValue>(props: ManyChoice<V>) {
  const id = useId()
  const look = lookOf(props, 'chips')
  const flush = useRowSurface() !== 'page'
  const disabled = props.disabled ?? false
  return (
    <div
      role="group"
      aria-label={props.label}
      data-setting={props.field ? undefined : props.setting}
      className={cn(groupClass({ ...props, look }, flush), look === 'chips' && 'gap-y-2')}
    >
      {props.options.map((option, index) => {
        const on = !disabled && props.value.includes(option.value)
        const own = `${id}-${index}`
        return (
          <ToolbarItem key={String(option.value)}>
            <Toggle
              aria-label={itemName(look, option)}
              aria-describedby={described(own, look, option)}
              title={hoverText(option)}
              pressed={on}
              disabled={disabled || option.reason !== undefined}
              onPressedChange={(next) =>
                props.onChange(
                  props.options
                    .filter((each) =>
                      each.value === option.value ? next : props.value.includes(each.value),
                    )
                    .map((each) => each.value),
                )
              }
              className={itemClass({ ...props, look }, option)}
            >
              <Face option={option} look={look} chosen={on} id={own} tile={props.tile} />
            </Toggle>
          </ToolbarItem>
        )
      })}
    </div>
  )
}

const BESIDE_WHERE_IT_FITS =
  'flex-row flex-wrap items-center gap-x-4 *:first:grow *:last:max-w-100 *:last:grow-999 *:last:basis-80'

export function Choice<V extends OptionValue>(props: ChoiceProps<V>) {
  const inRows = useRowSurface() !== 'page'
  const choice = props.multiple ? <ManyOf {...props} /> : <OneOf {...props} />
  if (!props.field) return choice
  return (
    <Field
      label={props.label}
      info={props.info}
      setting={props.setting}
      className={
        inRows && lookOf(props, props.multiple ? 'chips' : 'segments') === 'segments'
          ? BESIDE_WHERE_IT_FITS
          : ''
      }
    >
      {choice}
    </Field>
  )
}
