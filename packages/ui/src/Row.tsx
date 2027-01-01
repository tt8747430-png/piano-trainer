import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Check, Play, Square, type LucideIcon } from 'lucide-react'
import { useId, type ComponentProps, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { unbroken, unbrokenWords } from './lib/unbroken'
import { ButtonPlaceContext } from './button-place'
import { Checkbox } from './Checkbox'
import { InfoTip } from './InfoTip'
import { lastWord } from './last-word'
import { Chevron } from './Chevron'
import type { Paint } from './paint'
import { Kbd } from './primitives/kbd'
import { Switch } from './primitives/switch'
import { useCompactRows, useRowSurface } from './row-surface'
import { settingTip } from './setting-tip'
import { SwipeRow, type SwipeAction } from './SwipeRow'
import { IconTile, type TilePicture } from './IconTile'

const LONG_WORD = /\S{21}/

type RowTile =
  | ((
      | { icon: LucideIcon; numeral?: undefined; paint: Paint; picture?: TilePicture | undefined }
      | { icon: LucideIcon; numeral?: undefined; paint?: undefined; picture?: undefined }
      | { icon?: undefined; numeral: number; paint: Paint; picture?: undefined }
      | { icon?: undefined; numeral?: undefined; paint?: undefined; picture?: undefined }
    ) & { plays?: undefined; playing?: undefined })
  | {
      plays: true
      playing?: boolean | undefined
      icon?: undefined
      numeral?: undefined
      paint?: undefined
      picture?: undefined
    }

type RowTone = 'default' | 'link' | 'destructive'
type RowSize = 'row' | 'place' | 'head'

interface RowText {
  title: ReactNode
  detail?: string | undefined
  done?: boolean | undefined
  note?: string | undefined
  count?: string | undefined
  trailing?: ReactNode
  value?: string | undefined
  children?: ReactNode
  mark?: ReactNode
  lead?: ReactNode
  tone?: RowTone
  size?: RowSize
}

export type RowFaceProps = RowText & RowTile & { info?: ReactNode }

function TitleWithSign({ title, info }: { title: string; info: ReactNode }) {
  const { head, last } = lastWord(title)
  return (
    <>
      {head ? `${head} ` : null}
      <span className="whitespace-nowrap">
        {last}
        <InfoTip name={title} className="z-raised ms-2 align-middle">
          {info}
        </InfoTip>
      </span>
    </>
  )
}

function RowNote({ id, children }: { id?: string; children: string }) {
  return (
    <>
      {' '}
      <span
        id={id}
        className="block max-w-reading text-sm text-pretty wrap-break-word whitespace-normal text-muted-foreground"
      >
        {children}
      </span>
    </>
  )
}

export function RowFace({
  title,
  info,
  detail,
  done = false,
  note,
  count,
  icon: Icon,
  numeral,
  paint,
  picture,
  plays,
  playing = false,
  trailing,
  value,
  children,
  mark,
  lead,
  tone = 'default',
  size = 'row',
  end,
}: RowFaceProps & { end?: ReactNode }) {
  const head = size === 'head'
  const place = size === 'place'
  const compact = useCompactRows()
  const signed = Boolean(info) && typeof title === 'string'
  const name = (
    <span
      data-slot="row-title"
      className={cn(
        signed ? 'block' : 'line-clamp-2 narrow-phone:line-clamp-4',
        'leading-tight text-pretty wrap-break-word hyphens-long-words',
        head ? 'text-xl' : compact ? 'text-sm' : 'text-base',
        detail || place || head ? 'font-semibold' : 'font-normal',
        tone === 'link' && 'text-link',
      )}
    >
      {info && typeof title === 'string' ? (
        <TitleWithSign title={unbroken(title)} info={info} />
      ) : (
        unbrokenWords(title)
      )}
    </span>
  )
  return (
    <>
      {mark}
      {lead}
      {plays ? (
        <IconTile
          icon={playing ? Square : Play}
          paint="yellow"
          pale={!playing}
          size={place || head ? 'row' : 'small'}
          className={playing ? undefined : 'text-play-sign'}
        />
      ) : Icon && paint ? (
        <IconTile
          icon={Icon}
          picture={picture}
          paint={paint}
          size={place || head ? 'row' : 'small'}
        />
      ) : numeral !== undefined && paint ? (
        <IconTile numeral={numeral} paint={paint} size={place || head ? 'row' : 'small'} />
      ) : Icon ? (
        <Icon
          aria-hidden
          className={cn(
            'shrink-0 large-text:hidden',
            tone === 'link' ? 'size-5 text-link' : 'size-6',
          )}
        />
      ) : null}
      <span
        className={cn(
          compact && 'py-2',
          value
            ? 'max-w-[65%] min-w-min flex-[1_4_auto] large-text:max-w-none large-text:min-w-0 large-text:flex-1'
            : 'min-w-0 flex-1',
        )}
      >
        {name}
        {count ? (
          <>
            {' '}
            <span className={cn('flex min-w-0 text-sm text-muted-foreground', place && 'mt-1')}>
              {detail ? (
                <>
                  <span className="truncate">{unbrokenWords(detail)}</span>
                  <span className="shrink-0 whitespace-pre">{' · '}</span>
                </>
              ) : null}
              <span className="shrink-0">{count}</span>
            </span>
          </>
        ) : detail ? (
          <>
            {' '}
            <span
              data-slot="row-detail"
              className={cn(
                'max-w-reading text-sm text-pretty wrap-break-word hyphens-longest-words text-muted-foreground large-text:line-clamp-6',
                done && 'font-semibold text-success',
                place ? 'mt-1 line-clamp-5' : 'line-clamp-2 narrow-phone:line-clamp-4',
              )}
            >
              {done ? (
                <Check
                  aria-hidden
                  className="me-1 inline size-4 align-text-bottom"
                  strokeWidth={3}
                />
              ) : null}
              {unbrokenWords(detail)}
            </span>
          </>
        ) : null}
        {note ? <RowNote>{note}</RowNote> : null}
        {children ? <> {children}</> : null}
      </span>
      {trailing ? <ButtonPlaceContext value="row"> {trailing}</ButtonPlaceContext> : null}
      {value ? (
        <>
          {' '}
          <span
            data-slot="row-value"
            className={cn(
              'ms-auto -me-3 line-clamp-2 pe-3 text-end text-muted-foreground tabular-nums large-text:order-last large-text:mx-0 large-text:line-clamp-none large-text:basis-full large-text:pe-0 large-text:text-start',
              LONG_WORD.test(value) ? 'min-w-0 hyphens-long-words wrap-anywhere' : 'min-w-min',
            )}
          >
            {unbrokenWords(value)}
          </span>
        </>
      ) : null}
      {end}
    </>
  )
}

interface RowFrame {
  setting?: string | undefined
  swipe?: { leading?: readonly SwipeAction[]; trailing?: readonly SwipeAction[] } | undefined
  controls?: ReactNode
}

type Native = Omit<
  ComponentProps<'button'>,
  keyof RowText | keyof RowFrame | 'type' | 'onClick' | 'disabled' | 'aria-pressed'
>

interface RowButtonKind extends RowFrame, Native {
  as?: 'button'
  onClick?: ComponentProps<'button'>['onClick']
  disabled?: boolean | undefined
  reason?: string | undefined
  current?: boolean
  chosen?: boolean | undefined
  opens?: boolean
  keys?: string | undefined
}

interface RowLinkKind extends RowFrame {
  as: 'link'
  render: useRender.RenderProp
  opens?: boolean
  press?: HTMLAttributes<HTMLElement>
}

interface RowCheckKind extends RowFrame {
  as: 'check'
  tick?: 'first' | 'last'
  checked: boolean
  onCheckedChange: (checked: boolean, range: boolean) => void
}

interface RowSwitchKind extends RowFrame {
  as: 'switch'
  icon?: LucideIcon | undefined
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  reason?: string | undefined
  description?: string | undefined
}

interface RowSelectKind extends RowFrame, Native {
  as: 'select'
  render?: useRender.RenderProp
  onClick?: ComponentProps<'button'>['onClick']
}

interface RowStaticKind extends RowFrame {
  as: 'static'
  control?: ReactNode
}

type RowSwitchProps = RowSwitchKind & { title: string; info?: ReactNode } & Pick<
    RowText,
    'note' | 'lead' | 'size'
  >
type RowSelectProps = RowSelectKind & { title: string; info?: ReactNode } & Pick<
    RowText,
    'value' | 'mark' | 'size'
  >

type RowProps =
  | (RowText & RowTile & (RowButtonKind | RowLinkKind | RowCheckKind))
  | (RowText &
      RowTile &
      RowStaticKind &
      ({ info?: undefined } | { title: string; info?: ReactNode }))
  | RowSwitchProps
  | RowSelectProps

const ROOM = {
  row: 'min-h-12 gap-3 px-4 py-2 text-base',
  place: 'min-h-16 gap-3 px-4 py-2 text-base',
  head: 'gap-4 py-1',
  compact: 'min-h-11 gap-3 px-3 text-sm',
} as const

const CHEVRON_LAST = {
  row: 'has-[>[data-slot=chevron]:last-child]:pe-3',
  place: 'has-[>[data-slot=chevron]:last-child]:pe-3',
  head: '',
  compact: 'has-[>[data-slot=chevron]:last-child]:pe-2',
} as const

const PICKER_LAST = {
  row: 'has-[>[data-picker=quiet]:last-child]:pe-1',
  place: 'has-[>[data-picker=quiet]:last-child]:pe-1',
  head: '',
  compact: 'has-[>[data-picker=quiet]:last-child]:pe-0',
} as const

const PRESS = 'group/row reacts focus-visible:-outline-offset-3 aria-[current=true]:chosen-row'

function useRoom(size: RowSize, controls: boolean) {
  const surface = useRowSurface()
  const compact = useCompactRows()
  return {
    room: cn(
      'flex w-full min-w-0 items-center text-start text-foreground no-underline large-text:gap-y-0 large-text:has-[>[data-slot=row-value]]:flex-wrap',
      ROOM[compact ? 'compact' : size],
      !controls && CHEVRON_LAST[compact ? 'compact' : size],
      !controls && PICKER_LAST[compact ? 'compact' : size],
      surface === 'columns' &&
        'sm:px-0 sm:has-[>[data-slot=chevron]:last-child]:pe-0 sm:has-[>[data-picker=quiet]:last-child]:pe-0 sm:has-data-[slot=row-detail]:items-start sm:*:data-[slot=chevron]:self-center',
      surface === 'page' && 'rounded-card',
      surface === 'band' && 'rounded-control',
    ),
    flush: surface !== 'page',
    tall: surface === 'page' ? 'h-full' : surface === 'columns' ? 'sm:h-full' : '',
  }
}

function Frame({
  swipe,
  controls,
  flush,
  tall,
  children,
}: Pick<RowFrame, 'swipe' | 'controls'> & { flush: boolean; tall: string; children: ReactNode }) {
  const swiped = Boolean(swipe?.leading?.length || swipe?.trailing?.length)
  const surface = useRowSurface()
  const body = controls ? (
    <div
      data-slot="row-frame"
      className={cn(
        'flex min-w-0 items-center gap-1 pe-1 reacts-with-main *:data-[slot=row-main]:reacts-not has-[>[aria-current=true]]:bg-chosen',
        tall,
        flush ? swiped && 'rounded-[inherit]' : 'rounded-card',
        surface === 'band' && 'rounded-control',
      )}
    >
      {children}
      <ButtonPlaceContext value="row">{controls}</ButtonPlaceContext>
    </div>
  ) : (
    children
  )
  return swipe && swiped ? (
    <SwipeRow leading={swipe.leading ?? []} trailing={swipe.trailing ?? []} className={tall}>
      {body}
    </SwipeRow>
  ) : (
    body
  )
}

export function Row(props: RowProps) {
  const size = props.size ?? 'row'
  const { room, flush, tall } = useRoom(size, Boolean(props.controls))
  const main = props.controls ? cn(room, 'flex-1 self-stretch rounded-[inherit] pe-0') : room
  return (
    <Frame swipe={props.swipe} controls={props.controls} flush={flush} tall={tall}>
      {props.as === 'link' ? (
        <LinkRow {...props} room={main} />
      ) : props.as === 'check' ? (
        <CheckRow {...props} room={main} />
      ) : props.as === 'switch' ? (
        <SwitchRow {...props} room={main} />
      ) : props.as === 'select' ? (
        <SelectRow {...props} room={main} />
      ) : props.as === 'static' ? (
        <StaticRow {...props} room={main} />
      ) : (
        <ButtonRow {...props} room={main} />
      )}
    </Frame>
  )
}

const dataOf = (setting: string | undefined, slot: string) => ({
  'data-setting': setting,
  'data-slot': slot,
})

function faceOf({
  title,
  info,
  detail,
  done,
  note,
  count,
  icon,
  numeral,
  paint,
  picture,
  plays,
  playing,
  trailing,
  value,
  children,
  mark,
  lead,
  tone,
  size,
}: RowFaceProps): RowFaceProps {
  const tile: RowTile = plays
    ? { plays, playing }
    : paint && icon
      ? { icon, paint, picture }
      : paint && numeral !== undefined
        ? { numeral, paint }
        : icon
          ? { icon }
          : {}
  return {
    title,
    info,
    detail,
    done,
    note,
    count,
    trailing,
    value,
    children,
    mark,
    lead,
    tone: tone ?? 'default',
    size: size ?? 'row',
    ...tile,
  }
}

function ButtonRow(props: RowText & RowTile & RowButtonKind & { room: string }) {
  const {
    onClick,
    disabled = false,
    reason,
    current = false,
    chosen,
    playing,
    opens = false,
    keys,
    setting,
    room,
    controls,
    as: _as,
    swipe: _swipe,
    title: _title,
    detail: _detail,
    done: _done,
    note: _note,
    count: _count,
    trailing: _trailing,
    value: _value,
    children: _children,
    mark: _mark,
    lead: _lead,
    tone: _tone,
    size: _size,
    icon: _icon,
    numeral: _numeral,
    paint: _paint,
    picture: _picture,
    plays: _plays,
    className,
    ...native
  } = props
  const face = faceOf(reason === undefined ? props : { ...props, detail: reason })
  return (
    <button
      {...native}
      type="button"
      onClick={onClick}
      disabled={disabled || reason !== undefined}
      data-setting={setting}
      data-slot={controls ? 'row-main' : 'row'}
      aria-current={current ? 'true' : undefined}
      aria-pressed={playing ?? chosen}
      className={cn(
        room,
        PRESS,
        'disabled:cursor-not-allowed disabled:text-muted-foreground disabled:*:not-has-data-[slot=row-title]:opacity-50 disabled:**:data-[slot=row-title]:text-muted-foreground',
        face.tone === 'destructive' && 'text-destructive',
        chosen && 'chosen-row',
        className,
      )}
    >
      <RowFace
        {...face}
        end={
          keys ? (
            <Kbd className="not-any-pointer-fine:hidden">{keys}</Kbd>
          ) : opens ? (
            <Chevron opens="page" />
          ) : undefined
        }
      />
    </button>
  )
}

function LinkRow(props: RowText & RowTile & RowLinkKind & { room: string }) {
  const { render, opens = true, press, setting, room, controls } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(press ?? {}, {
      ...dataOf(setting, controls ? 'row-main' : 'row'),
      className: cn(room, PRESS),
      children: <RowFace {...faceOf(props)} end={opens ? <Chevron opens="page" /> : undefined} />,
    }),
  })
}

function CheckRow(props: RowText & RowTile & RowCheckKind & { room: string }) {
  const { checked, onCheckedChange, setting, room, controls, tick = 'last' } = props
  const box = <Checkbox picture checked={checked} />
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-setting={setting}
      data-slot={controls ? 'row-main' : 'row'}
      onClick={(event) => onCheckedChange(!checked, event.shiftKey)}
      className={cn(room, PRESS)}
    >
      <RowFace {...faceOf(props)} {...(tick === 'first' ? { mark: box } : { trailing: box })} />
    </button>
  )
}

function SelectRow(props: RowSelectProps & { room: string }) {
  const {
    render,
    onClick,
    setting,
    room,
    title,
    info,
    value,
    mark,
    controls,
    as: _as,
    size: _size,
    swipe: _swipe,
    ...native
  } = props
  const frame = {
    ...dataOf(setting, controls ? 'row-main' : 'row'),
    className: cn(room, PRESS),
  }
  const face = (
    <>
      <span className="shrink-0 small-phone:min-w-min small-phone:flex-1 small-phone:text-pretty large-text:text-wrap large-text:wrap-break-word large-text:hyphens-longest-words">
        {info ? <TitleWithSign title={title} info={info} /> : title}
      </span>
      {mark ? (
        <span
          data-slot="row-value"
          className="flex min-w-0 flex-1 items-center justify-end gap-3 text-muted-foreground small-phone:max-w-[70%] small-phone:flex-initial large-text:max-w-none large-text:order-last large-text:basis-full large-text:justify-start"
        >
          {mark}
          <span className="truncate">{value}</span>
        </span>
      ) : (
        <span
          data-slot="row-value"
          className="min-w-0 flex-1 truncate text-end text-muted-foreground tabular-nums small-phone:max-w-[60%] small-phone:flex-initial large-text:max-w-none large-text:order-last large-text:basis-full large-text:text-start"
        >
          {value}
        </span>
      )}
      <Chevron opens="page" />
    </>
  )
  const button = useRender({
    defaultTagName: 'button',
    render: render ?? <button type="button" aria-haspopup="dialog" />,
    props: mergeProps<'button'>(native, {
      ...(onClick ? { onClick } : {}),
      ...(info
        ? {
            'aria-label': [title, value].filter(Boolean).join(' '),
            className:
              'absolute inset-0 rounded-[inherit] focus-visible:rounded-control focus-visible:-outline-offset-3',
          }
        : { ...frame, children: face }),
    }),
  })
  if (!info) return button
  return (
    <div {...frame} className={cn(frame.className, 'relative isolate')}>
      {button}
      {face}
    </div>
  )
}

function StaticRow(props: RowFaceProps & RowStaticKind & { room: string }) {
  const { control, setting, room } = props
  const compact = useCompactRows()
  return (
    <div
      data-setting={setting}
      data-slot="row"
      className={cn(
        room,
        compact && control ? 'py-1' : '',
        control
          ? 'flex-wrap justify-end gap-y-1 large-text:justify-start large-text:gap-y-1 large-text:[&>[aria-haspopup=dialog]:not(.border)]:-ms-3 [&>span:has([data-slot=row-title])]:basis-[min-content]'
          : '',
        'small-phone:has-[>:is(div,[aria-haspopup=dialog])]:flex-wrap small-phone:has-[>:is(div,[aria-haspopup=dialog])]:[&>span:has([data-slot=row-title])]:basis-auto large-text:has-[>:is(div,[aria-haspopup=dialog])]:[&>span:has([data-slot=row-title])]:basis-full large-text:[&>div:not([role=group])]:w-full',
      )}
    >
      <RowFace
        {...faceOf(props)}
        end={control ? <ButtonPlaceContext value="row">{control}</ButtonPlaceContext> : undefined}
      />
    </div>
  )
}

function SwitchRow(props: RowSwitchProps & { room: string }) {
  const {
    title,
    info,
    description,
    note,
    checked,
    disabled = false,
    reason,
    onCheckedChange,
    setting,
    room,
    lead,
    icon: Icon,
  } = props
  const compact = useCompactRows()
  const id = useId()
  const { head, last } = lastWord(title)
  const headId = `${id}-head`
  const lastId = `${id}-last`
  const off = disabled || reason !== undefined
  const tip = settingTip(description, info)
  const whyId = `${id}-reason`
  const descriptionId = `${id}-description`
  const noteId = `${id}-note`
  const describedBy = [
    note ? noteId : null,
    description ? descriptionId : null,
    reason ? whyId : null,
  ]
    .filter((each) => each !== null)
    .join(' ')
  return (
    <div
      data-slot="switch-row"
      data-setting={setting}
      className={cn(
        room,
        'relative isolate justify-between large-text:flex-wrap large-text:gap-y-1',
        !off && 'reacts',
      )}
    >
      {lead}
      {Icon ? <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" /> : null}
      <label
        htmlFor={id}
        className={cn(
          "min-w-0 flex-1 large-text:flex-auto after:absolute after:inset-0 after:content-['']",
          compact && 'py-2',
          off && 'text-muted-foreground',
        )}
      >
        {head ? <span id={headId}>{head} </span> : null}
        <span className="whitespace-nowrap">
          <span id={lastId}>{last}</span>
          {tip ? (
            <InfoTip name={title} className="z-raised ms-2 align-middle">
              {tip}
            </InfoTip>
          ) : null}
        </span>
        {note ? <RowNote id={noteId}>{note}</RowNote> : null}
        {description ? (
          <span id={descriptionId} className="sr-only">
            {description}
          </span>
        ) : null}
        {reason ? (
          <span id={whyId} className="block text-sm text-pretty text-muted-foreground">
            {reason}
          </span>
        ) : null}
      </label>
      <span className="contents large-text:block large-text:basis-full">
        <Switch
          id={id}
          aria-labelledby={head ? `${headId} ${lastId}` : lastId}
          aria-describedby={describedBy || undefined}
          checked={checked}
          disabled={off}
          onCheckedChange={onCheckedChange}
        />
      </span>
    </div>
  )
}
