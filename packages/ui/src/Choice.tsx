import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Toggle } from '@base-ui/react/toggle'
import { Check } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { Group } from './Group'
import { optionName, type Option, type OptionValue } from './option'
import { useRowSurface } from './row-surface'
import { LabelledControl } from './LabelledControl'
import { ToolbarItem } from './primitives/toolbar'

type ChoiceLook = 'segmented' | 'chips' | 'tiles' | 'cards' | 'rows'

interface ChoiceBase<V extends OptionValue> {
  readonly look?: ChoiceLook
  readonly label: string
  readonly options: readonly Option<V>[]
  readonly disabled?: boolean
  readonly className?: string
  readonly field?: 'under' | 'beside' | 'fold'
  readonly setting?: string
  readonly info?: ReactNode
  readonly size?: 'row' | 'dense'
  readonly scroll?: boolean
  readonly columns?: 2 | 3 | 4 | 6 | 7
  readonly tile?: (option: Option<V>, chosen: boolean) => ReactNode
  readonly again?: boolean
  readonly bare?: boolean
  readonly tileClassName?: string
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

const SEGMENT = {
  row: 'min-h-11 min-w-11 rounded-inner px-3 narrow-phone:px-1 py-1 text-sm font-medium ',
  dense: 'min-h-10 min-w-10 rounded-inner px-3 low-phone:px-1.5 text-footnote font-semibold',
} as const

const ITEM: Record<ChoiceLook, string> = {
  segmented:
    'inline-flex flex-1 flex-col items-center justify-center gap-1 text-center leading-tight whitespace-nowrap text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:not-data-checked:bg-muted-hover data-checked:bg-chosen data-checked:text-chosen-foreground data-checked:shadow-[inset_0_0_0_2px_var(--chosen-edge)]',
  chips:
    'inline-flex h-11 max-w-full min-w-11 shrink-0 items-center justify-center large-text:text-[6.5vw] rounded-control gap-1.5 bg-card px-3.5 text-subhead font-medium text-foreground line-in choice aria-pressed:shadow-[inset_0_0_0_2px_var(--chosen-edge)] data-checked:shadow-[inset_0_0_0_2px_var(--chosen-edge)] data-[empty]:not-data-checked:opacity-45',
  tiles:
    'group min-w-0 rounded-control bg-card text-foreground ring-1 ring-border transition-colors duration-quick hover:duration-0 ease-out hover:not-aria-checked:not-aria-pressed:bg-muted aria-checked:bg-chosen aria-checked:text-chosen-foreground aria-checked:ring-2 aria-checked:ring-chosen-edge aria-pressed:bg-chosen aria-pressed:text-chosen-foreground aria-pressed:ring-2 aria-pressed:ring-chosen-edge',
  cards: 'flex w-full items-center gap-3 py-2 pe-4 text-left',
  rows: 'flex min-h-12 w-full items-center gap-3 py-2 ps-4 pe-3 text-left text-base text-foreground transition-colors duration-quick ease-out hover:bg-muted active:bg-pressed',
}

const GROUP: Record<ChoiceLook, string> = {
  segmented: 'grid w-full gap-0.5 bg-muted p-1',
  chips: 'flex gap-2',
  tiles: 'grid gap-2',
  cards: 'gap-2',
  rows: 'flex flex-col',
}

const FOUR_OR_TWO =
  'grid-cols-[repeat(auto-fit,minmax(max(25%-2px,min(50%-2px,(42rem-100%)*999)),1fr))]'

function segmentedGrid(options: readonly Option<OptionValue>[]): string {
  const letters = options.reduce((sum, option) => sum + option.label.length, 0)
  const widest = options.length * Math.max(...options.map((option) => option.label.length))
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

function drawnAsSign(look: ChoiceLook, option: Option<OptionValue>): boolean {
  return look === 'segmented' && option.face !== undefined
}

function hoverText(option: Option<OptionValue>): string | undefined {
  if (option.reason !== undefined) return option.reason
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
  if (look === 'rows' || look === 'cards')
    return (
      <>
        {option.icon === undefined ? null : look === 'cards' ? (
          <span
            aria-hidden
            className="grid h-12 w-16 flex-none large-text:hidden place-items-center rounded-control bg-card text-foreground ring-1 ring-border"
          >
            {option.icon}
          </span>
        ) : (
          <span aria-hidden className="flex shrink-0 [&_svg]:size-5">
            {option.icon}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn('text-pretty', look === 'cards' && 'font-semibold')}>
            {option.face ?? option.label}
          </span>
          {detail}
        </span>
        {look === 'rows' ? (
          chosen ? (
            <Check aria-hidden className="size-5.5 shrink-0 text-chosen-edge" strokeWidth={2.5} />
          ) : null
        ) : (
          <span
            aria-hidden
            className={cn(
              'grid size-5.5 flex-none place-items-center rounded-full',
              chosen
                ? 'bg-chosen-solid text-chosen-solid-foreground'
                : 'shadow-[inset_0_0_0_2px_var(--color-border)]',
            )}
          >
            {chosen ? <Check className="size-3.5" strokeWidth={3} /> : null}
          </span>
        )}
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
  const look = props.look ?? 'segmented'
  return cn(
    'cursor-default select-none focus-visible:-outline-offset-3 data-disabled:opacity-50',
    !(look === 'tiles' && props.bare) && ITEM[look],
    look === 'segmented' && SEGMENT[props.size ?? 'row'],
    look === 'chips' &&
      !props.scroll &&
      'large-text:h-auto large-text:min-h-11 large-text:py-1 large-text:text-start large-text:whitespace-normal large-text:[&>.truncate]:whitespace-normal',
    look === 'tiles' &&
      !props.tile &&
      'flex min-h-11 flex-col items-center gap-2 p-2 text-center text-sm leading-tight font-medium text-pretty',
    look === 'tiles' && !props.tile && option.icon === undefined && 'justify-center',
    look === 'cards' && (option.icon === undefined ? 'min-h-12 ps-4' : 'min-h-16 ps-2'),
    props.tileClassName,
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
  if (look === 'tiles') return optionName(option) ?? option.label
  return (
    optionName(option) ??
    ((option.detail || option.face) && look === 'segmented' ? option.label : undefined)
  )
}

function groupClass<V extends OptionValue>(props: ChoiceBase<V>, flush: boolean): string {
  const look = props.look ?? 'segmented'
  return cn(
    GROUP[look],
    look === 'segmented' && segmentedGrid(props.options),
    look === 'segmented' && 'rounded-control',
    look === 'chips' &&
      (props.scroll
        ? '-mx-(--gutter) scrollbar-none overflow-x-auto overscroll-x-contain px-(--gutter)'
        : 'flex-wrap'),
    look === 'tiles' && props.columns !== undefined && COLUMNS[props.columns],
    look === 'cards' &&
      (props.options.every((option) => option.more === undefined)
        ? 'grid grid-cols-2'
        : 'flex flex-col'),
    look === 'rows' &&
      !flush &&
      'card overflow-hidden has-focus-visible:overflow-visible rows-hairline',
    look === 'rows' && flush && 'rows-line',
    props.className,
  )
}

function OneOf<V extends OptionValue>(props: OneChoice<V>) {
  const id = useId()
  const look = props.look ?? 'segmented'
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
        onClick={props.again && chosen ? () => props.onChange(option.value) : undefined}
        className={itemClass(props, option)}
      >
        <Face option={option} look={look} chosen={chosen} id={own} tile={props.tile} />
      </Radio.Root>
    )
  }
  return (
    <RadioGroup
      aria-label={props.label}
      data-setting={props.field && props.field !== 'fold' ? undefined : props.setting}
      value={props.value}
      disabled={props.disabled ?? false}
      onValueChange={(next) => {
        const picked = props.options.find((option) => option.value === next)
        if (picked && picked.value !== props.value) props.onChange(picked.value)
      }}
      className={cn(groupClass(props, flush), look === 'cards' && 'data-disabled:opacity-50')}
    >
      {props.options.map((option, index) =>
        look === 'cards' ? (
          <Card key={String(option.value)} chosen={option.value === props.value} option={option}>
            {radio(option, index)}
          </Card>
        ) : (
          radio(option, index)
        ),
      )}
    </RadioGroup>
  )
}

function Card<V extends OptionValue>({
  chosen,
  option,
  children,
}: {
  chosen: boolean
  option: Option<V>
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-card',
        chosen
          ? 'bg-chosen ring-2 ring-chosen-edge [--color-hairline:color-mix(in_oklab,var(--color-chosen-edge)_30%,transparent)]'
          : 'bg-card ring-1 ring-hairline',
      )}
    >
      {children}
      {(chosen || option.open) && option.more ? (
        <div className="flex flex-col rows-hairline border-t border-hairline">{option.more}</div>
      ) : null}
    </div>
  )
}

function ManyOf<V extends OptionValue>(props: ManyChoice<V>) {
  const id = useId()
  const look = props.look ?? 'chips'
  const flush = useRowSurface() !== 'page'
  const disabled = props.disabled ?? false
  return (
    <div
      role="group"
      aria-label={props.label}
      data-setting={props.field && props.field !== 'fold' ? undefined : props.setting}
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

function FoldedField({
  label,
  info,
  children,
}: {
  label: string
  info: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(true)
  return (
    <Group
      level="section"
      surface="bare"
      title={label}
      info={info}
      fold={{ open, toggle: () => setOpen((was) => !was) }}
    >
      {children}
    </Group>
  )
}

export function Choice<V extends OptionValue>(props: ChoiceProps<V>) {
  const choice = props.multiple ? <ManyOf {...props} /> : <OneOf {...props} />
  if (!props.field) return choice
  if (props.field === 'fold')
    return (
      <FoldedField label={props.label} info={props.info}>
        {choice}
      </FoldedField>
    )
  return (
    <LabelledControl
      label={props.label}
      info={props.info}
      layout={props.field}
      setting={props.setting}
    >
      {choice}
    </LabelledControl>
  )
}
