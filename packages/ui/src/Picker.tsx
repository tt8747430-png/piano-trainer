import { ChevronsUpDown } from 'lucide-react'
import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useHeldWhile } from './lib/use-held-while'
import { cn } from './lib/cn'
import { elementIn } from './lib/elements'
import { matchesQuery } from './lib/fold-text'
import { useMediaQuery } from './lib/use-media-query'
import { Listbox } from './Listbox'
import { optionName, type Option, type OptionValue } from './option'
import { PICKER_START_HOOK, type PickerStart } from './picker-start'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { SearchBox } from './SearchBox'
import { Sheet, SheetContent, SheetTrigger } from './Sheet'

const SHEET_WIDTH = '(max-width: 29.99rem)'

type PickerLook = 'field' | 'bare' | 'quiet' | 'title'

const SEARCHED_FROM = 24

interface PickerPanel {
  close(): void
  start: PickerStart
}

interface PickerGroup<V extends OptionValue> {
  readonly label?: string
  readonly options: readonly Option<V>[]
}

interface PickerBase {
  readonly label: string
  readonly look?: PickerLook
  readonly trigger?: ReactElement
  readonly disabled?: boolean
  readonly align?: 'start' | 'end'
  readonly wide?: boolean
  readonly className?: string
}

interface PanelPicker extends PickerBase {
  readonly fits?: boolean
  readonly face: ReactNode
  readonly spoken: string
  readonly children: (panel: PickerPanel) => ReactNode
  readonly multiple?: never
  readonly value?: never
  readonly onChange?: never
}

interface ListBase<V extends OptionValue> extends PickerBase {
  readonly options?: readonly Option<V>[]
  readonly groups?: readonly PickerGroup<V>[]
  readonly children?: never
}

interface OnePicker<V extends OptionValue> extends ListBase<V> {
  readonly multiple?: false
  readonly value: V
  readonly onChange: (value: V) => void
  readonly face?: (value: V) => ReactNode
  readonly said?: (value: V) => string
}

interface ManyPicker<V extends OptionValue> extends ListBase<V> {
  readonly multiple: true
  readonly value: readonly V[]
  readonly onChange: (value: V[]) => void
  readonly none?: string
}

interface OpenList<V extends OptionValue> {
  readonly look: 'list'
  readonly label: string
  readonly value: V | null
  readonly onChange: (value: V) => void
  readonly options?: readonly Option<V>[]
  readonly groups?: readonly PickerGroup<V>[]
  readonly multiple?: never
  readonly children?: never
}

type PickerProps<V extends OptionValue> = PanelPicker | OnePicker<V> | ManyPicker<V> | OpenList<V>

const TRIGGER: Record<PickerLook, string> = {
  field:
    'narrow-phone:button-wraps large-text:flex-wrap large-text:gap-y-0 h-11 rounded-control border border-input bg-card px-3 text-base hover:bg-muted data-popup-open:bg-muted',
  bare: 'narrow-phone:button-wraps h-11 rounded-control border border-input bg-card px-3 text-base hover:bg-muted data-popup-open:bg-muted',
  quiet:
    'large-text:button-wraps h-10 gap-1 rounded-control ps-3 pe-2 text-sm hover:bg-muted data-popup-open:bg-muted pointer-coarse:h-11',
  title:
    'h-auto min-h-12 max-w-full gap-2 rounded-card bg-muted pt-1 pe-2 pb-3 ps-3 text-5xl large-text:text-[14vw] font-semibold whitespace-normal hover:bg-muted [&>span]:flex [&>span]:min-w-0 [&>span]:items-center [&>span]:text-left [&>span]:text-balance [&>span]:font-semibold',
}

const WHOLE_WHEN_NARROW =
  'font-semibold narrow-phone:overflow-visible narrow-phone:text-left narrow-phone:whitespace-normal'

const VALUE: Record<PickerLook, string> = {
  field: WHOLE_WHEN_NARROW,
  bare: WHOLE_WHEN_NARROW,
  quiet: 'text-end font-normal large-text:text-left large-text:whitespace-normal',
  title: 'font-semibold',
}

const groupsOf = <V extends OptionValue>(
  props: Pick<ListBase<V>, 'groups' | 'options'>,
): readonly PickerGroup<V>[] => props.groups ?? [{ options: props.options ?? [] }]

function TitleChevrons() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 18"
      width={10}
      height={15}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 self-center text-foreground opacity-55"
    >
      <path d="m2.5 6.5 3.5-3.5 3.5 3.5M2.5 11.5l3.5 3.5 3.5-3.5" />
    </svg>
  )
}

function Shell({
  label,
  look = 'field',
  trigger: ownTrigger,
  disabled = false,
  align = 'start',
  wide = false,
  fits = false,
  className,
  face: value,
  spoken,
  longest,
  children,
}: PickerBase & {
  fits?: boolean
  face: ReactNode
  spoken: string
  longest?: string
  children: (panel: PickerPanel) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const sheet = useHeldWhile(open, useMediaQuery(SHEET_WIDTH))
  const focus = () => {
    const start = elementIn(document, PICKER_START_HOOK.is(id), HTMLElement)
    return (
      (start?.hasAttribute('tabindex') ? start : elementIn(start, '[tabindex="0"]', HTMLElement)) ??
      true
    )
  }
  const panel = { close: () => setOpen(false), start: PICKER_START_HOOK.on(id) }
  const shown = look === 'field'
  const name = shown ? `${label}: ${spoken}` : `${spoken}, ${label}`
  const face = (
    <>
      {shown ? (
        <span
          aria-hidden
          className="text-muted-foreground large-text:basis-full large-text:text-start"
        >
          {label}
        </span>
      ) : null}
      <span
        aria-hidden
        className={cn('min-w-0 -mb-[0.2em] truncate pb-[0.2em] text-start', VALUE[look])}
      >
        {value}
        {longest !== undefined && look !== 'title' && !sheet ? (
          <span data-slot="picker-room" className="block h-0 truncate pe-4 text-base">
            {longest}
          </span>
        ) : null}
      </span>
      {look === 'title' ? (
        <TitleChevrons />
      ) : (
        <ChevronsUpDown
          aria-hidden
          className={cn(
            'ms-auto size-4 shrink-0 text-muted-foreground',
            look === 'quiet' && 'text-foreground opacity-55',
          )}
        />
      )}
      <span className="sr-only">{name}</span>
    </>
  )
  const trigger = ownTrigger ?? (
    <button
      type="button"
      aria-haspopup="dialog"
      disabled={disabled}
      className={cn(
        'relative inline-flex min-w-0 max-w-full items-center gap-2 whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out select-none disabled:cursor-not-allowed disabled:opacity-50',
        TRIGGER[look],
        className,
      )}
    />
  )
  if (sheet) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={trigger}>{ownTrigger ? undefined : face}</SheetTrigger>
        <SheetContent title={label} initialFocus={focus}>
          {open ? children(panel) : null}
        </SheetContent>
      </Sheet>
    )
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger}>{ownTrigger ? undefined : face}</PopoverTrigger>
      <PopoverContent
        aria-label={label}
        align={align}
        list={!fits}
        initialFocus={focus}
        className={cn(
          'has-[>div>[role=listbox]]:p-1 has-[>[role=listbox]]:p-1 max-h-[min(28rem,var(--available-height))]',
          longest !== undefined
            ? 'w-max max-w-[min(20rem,var(--available-width))] min-w-[max(8rem,var(--anchor-width))]'
            : fits
              ? 'max-h-none w-auto p-3'
              : wide
                ? 'w-[min(24rem,calc(100vw-2rem))]'
                : 'w-[min(20rem,calc(100vw-2rem))]',
        )}
      >
        {children(panel)}
      </PopoverContent>
    </Popover>
  )
}

const longestOf = <V extends OptionValue>(options: readonly Option<V>[]) =>
  options.reduce((longest, { label }) => (label.length > longest.length ? label : longest), '')

const LONGEST_SYMBOL = 10
const SYMBOL_WIDTH = 0.85

const symbolColumn = <V extends OptionValue>(groups: readonly PickerGroup<V>[]) => {
  const longest = Math.max(
    0,
    ...groups.flatMap(({ options }) => options.map((o) => (o.detail ? o.label.length : 0))),
  )
  return longest <= LONGEST_SYMBOL ? longest : 0
}

function OptionFace<V extends OptionValue>({
  option,
  column,
}: {
  option: Option<V>
  column: number
}) {
  return (
    <span className="flex min-w-0 items-center gap-2 large-text:flex-wrap large-text:gap-y-0">
      {option.icon}
      <span
        className={cn(
          'min-w-0 wrap-break-word large-text:hyphens-long-words',
          option.detail && column > 0 && 'shrink-0 large-text:shrink',
        )}
        style={option.detail && column > 0 ? { minWidth: `${column * SYMBOL_WIDTH}ch` } : undefined}
      >
        {option.label}
      </span>
      {option.detail ? (
        <span className="min-w-0 leading-snug wrap-break-word text-muted-foreground">
          {option.detail}
        </span>
      ) : null}
    </span>
  )
}

function PickerList<V extends OptionValue>({
  label,
  groups,
  chosen,
  onChoose,
}: {
  label: string
  groups: readonly PickerGroup<V>[]
  chosen: (value: V) => boolean
  onChoose: (value: V) => void
}) {
  const column = symbolColumn(groups)
  return (
    <Listbox
      label={label}
      groups={groups
        .filter((group) => group.options.length > 0)
        .map((group) => ({
          ...(group.label ? { label: group.label } : {}),
          options: group.options.map((option) => ({
            key: String(option.value),
            selected: chosen(option.value),
            ...(option.reason === undefined ? {} : { disabled: true }),
            name: optionName(option),
            content: <OptionFace option={option} column={column} />,
            onChoose: () => onChoose(option.value),
          })),
        }))}
    />
  )
}

function OptionsInPlace<V extends OptionValue>(props: OpenList<V>) {
  const { t } = useTranslation('common')
  const [query, setQuery] = useState('')
  const groups = groupsOf(props)
  const searched = groups.flatMap((group) => group.options).length >= SEARCHED_FROM
  const found = groups.map((group) => ({
    ...group,
    options: group.options.filter(({ label, title = '', detail = '' }) =>
      matchesQuery([label, title, detail], query),
    ),
  }))
  const list = (
    <PickerList
      label={props.label}
      groups={searched ? found : groups}
      chosen={(each) => each === props.value}
      onChoose={props.onChange}
    />
  )
  if (!searched) return list
  return (
    <div className="flex flex-col gap-3">
      <SearchBox label={t('nav.search')} value={query} onChange={setQuery} surface="sheet" />
      {found.every((group) => group.options.length === 0) ? (
        <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
          {t('picker.none', { query: query.trim() })}
        </p>
      ) : (
        list
      )}
    </div>
  )
}

export function Picker<V extends OptionValue>(props: PickerProps<V>) {
  if (props.look === 'list') return <OptionsInPlace {...props} />
  if (props.children) return <Shell {...props} />
  const groups = groupsOf(props)
  const all = groups.flatMap((group) => group.options)
  const shown = groups.map((group) => ({
    ...group,
    options: group.options.filter((option) => option.reason === undefined),
  }))
  if (props.multiple) {
    const { value, onChange, none } = props
    const column = symbolColumn(shown)
    const picked = all.filter((option) => value.includes(option.value))
    const said = picked.map((option) => option.short ?? option.label).join(', ')
    return (
      <Shell {...props} longest="" face={said || none} spoken={said || (none ?? '')}>
        {({ start }) => (
          <div {...start}>
            <Listbox
              label={props.label}
              multiple
              groups={shown
                .filter((group) => group.options.length > 0)
                .map((group) => ({
                  ...(group.label ? { label: group.label } : {}),
                  options: group.options.map((option) => ({
                    key: String(option.value),
                    selected: value.includes(option.value),
                    name: optionName(option),
                    content: <OptionFace option={option} column={column} />,
                    onChoose: () =>
                      onChange(
                        all
                          .filter((each) =>
                            each.value === option.value
                              ? !value.includes(each.value)
                              : value.includes(each.value),
                          )
                          .map((each) => each.value),
                      ),
                  })),
                }))}
            />
          </div>
        )}
      </Shell>
    )
  }
  const { value, onChange, face, said } = props
  const current = all.find((option) => option.value === value)
  const spoken = said
    ? said(value)
    : current
      ? (optionName(current) ?? current.label)
      : String(value)
  return (
    <Shell
      {...props}
      longest={longestOf(all)}
      face={face ? face(value) : (current?.label ?? String(value))}
      spoken={spoken}
    >
      {({ close, start }) => (
        <div {...start}>
          <PickerList
            label={props.label}
            groups={shown}
            chosen={(each) => each === value}
            onChoose={(next) => {
              close()
              if (next !== value) onChange(next)
            }}
          />
        </div>
      )}
    </Shell>
  )
}
