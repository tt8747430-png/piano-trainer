import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { LucideIcon } from 'lucide-react'
import {
  isValidElement,
  use,
  useId,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  buttonFace,
  buttonShape,
  inPageToolbar,
  type ButtonSize,
  type ButtonTone,
  type PressedTone,
} from './button-look'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { filled } from './filled'
import { cn } from './lib/cn'
import { WHY_OFF_HOOK } from './lib/dom-hooks'
import { Button as PlainButton, buttonVariants } from './primitives/button'
import { Spinner } from './primitives/spinner'
import { ToolbarItem } from './primitives/toolbar'

export type ButtonIcon = LucideIcon | ReactElement

type Named =
  | { children: ReactNode; label?: string; icon?: ButtonIcon; roomFor?: readonly string[] }
  | { children?: undefined; label: string; icon: ButtonIcon; roomFor?: undefined }

interface Look {
  tone?: ButtonTone
  size?: ButtonSize
  wide?: boolean
}

type NamedHere = 'aria-label' | 'aria-pressed' | 'aria-busy' | 'children'

type Press = {
  render?: undefined
  pressed?: boolean
  pressedTone?: PressedTone
  waiting?: boolean
  reason?: string
} & Omit<ComponentProps<'button'>, NamedHere>

type Go = {
  render: ReactElement
  pressed?: undefined
  pressedTone?: undefined
  waiting?: undefined
  reason?: undefined
} & Omit<ComponentProps<'a'>, NamedHere>

type ButtonProps = Named & Look & (Press | Go)

function lookOf(
  { children, label, tone, size = 'default', wide = false }: LookProps,
  place: ButtonPlace,
  {
    pressed = false,
    pressedTone = 'ink',
    off = false,
  }: { pressed?: boolean; pressedTone?: PressedTone; off?: boolean },
) {
  const words = children !== undefined
  const large = size === 'large' || wide
  const main = tone === 'primary' || tone === 'yellow'
  const face = buttonFace({ place, tone, words, pressed, pressedTone, off })
  const tip = label ?? (inPageToolbar(place) && typeof children === 'string' ? children : undefined)
  return {
    variant: face.variant,
    size: words ? (large ? 'lg' : 'default') : large ? 'icon-lg' : 'icon',
    className: cn('text-center', buttonShape({ place, main, words, wide, size }), face.className),
    main,
    tip,
  } as const
}

type LookProps = Look & {
  children?: ReactNode
  label?: string
  icon?: ButtonIcon
  roomFor?: readonly string[] | undefined
}

function Contents({
  icon: Icon,
  children,
  place,
  main,
  roomFor,
}: {
  roomFor: readonly string[] | undefined
  icon: ButtonIcon | undefined
  children: ReactNode
  place: ButtonPlace
  main: boolean
}) {
  const drawn = isValidElement(Icon)
  const bar = inPageToolbar(place)
  const line = cn(
    'max-w-full',
    bar &&
      (place === 'header'
        ? 'truncate'
        : '-mx-1 box-content line-clamp-2 shrink-0 px-1 hyphens-longest-words leading-tight wrap-break-word text-balance whitespace-normal'),
  )
  const folds = place === 'header' && !main && Icon && '@max-4xl/head:sr-only'
  return (
    <>
      {drawn ? (
        <span
          aria-hidden
          className={cn(
            'inline-flex shrink-0 items-center has-data-[slot=chevron]:order-last',
            bar && 'h-6 text-lg leading-none font-semibold tabular-nums landscape-phone:h-5',
            place === 'header' && children !== undefined && 'order-last',
          )}
        >
          {Icon}
        </span>
      ) : Icon ? (
        <Icon aria-hidden className={filled(Icon)} />
      ) : null}
      {roomFor ? (
        <span
          className={cn(
            'grid max-w-full min-w-0 items-center',
            bar && place !== 'header' ? 'justify-items-center' : 'justify-items-start',
            folds,
          )}
        >
          <span className={cn('col-start-1 row-start-1', line)}>{children}</span>
          {[...new Set(roomFor)].map((words) => (
            <span
              key={words}
              aria-hidden
              data-words={words}
              className={cn(
                'invisible col-start-1 row-start-1 after:content-[attr(data-words)]',
                line,
              )}
            />
          ))}
        </span>
      ) : bar && children !== undefined ? (
        <span className={cn(line, folds)}>{children}</span>
      ) : (
        children
      )}
    </>
  )
}

function PressFace({
  children,
  label,
  icon,
  roomFor,
  tone,
  size,
  wide,
  pressed,
  pressedTone,
  waiting = false,
  reason,
  disabled = false,
  title,
  className,
  ...native
}: LookProps & Press) {
  const place = use(ButtonPlaceContext)
  const reasonId = useId()
  const off = disabled || Boolean(reason)
  const look = lookOf({ children, label, tone, size, wide }, place, {
    pressed,
    pressedTone,
    off,
  })
  const why = reason && children === undefined && label ? [label, reason].join(': ') : reason
  const contents = (
    <Contents icon={icon} place={place} main={look.main} roomFor={roomFor}>
      {children}
    </Contents>
  )
  return (
    <PlainButton
      {...native}
      variant={look.variant}
      size={look.size}
      aria-label={label}
      aria-pressed={pressed}
      aria-busy={waiting || undefined}
      {...(reason
        ? { 'aria-describedby': reasonId, 'aria-disabled': true, ...WHY_OFF_HOOK.on() }
        : {})}
      title={why ?? title ?? look.tip}
      disabled={off || waiting}
      focusableWhenDisabled={Boolean(reason) || waiting}
      className={cn(look.className, waiting && 'relative', className)}
    >
      {waiting ? (
        <>
          <Spinner className="absolute size-5" />
          <span className="inline-flex [flex-direction:inherit] items-center justify-center gap-[inherit] opacity-0">
            {contents}
          </span>
        </>
      ) : (
        contents
      )}
      {reason ? (
        <span id={reasonId} hidden>
          {reason}
        </span>
      ) : null}
    </PlainButton>
  )
}

function LinkFace({
  children,
  label,
  icon,
  roomFor,
  tone,
  size,
  wide,
  render,
  title,
  className,
  ...native
}: LookProps & Go) {
  const place = use(ButtonPlaceContext)
  const look = lookOf({ children, label, tone, size, wide }, place, {})
  const link = useRender({
    defaultTagName: 'a',
    render,
    state: { slot: 'button' },
    props: mergeProps<'a'>(
      {
        className: cn(
          buttonVariants({ variant: look.variant, size: look.size }),
          look.className,
          className,
        ),
        'aria-label': label,
        title: title ?? look.tip,
        children: (
          <Contents icon={icon} place={place} main={look.main} roomFor={roomFor}>
            {children}
          </Contents>
        ),
      },
      native,
    ),
  })
  return <ToolbarItem link>{link}</ToolbarItem>
}

export function Button(props: ButtonProps) {
  return props.render === undefined ? <PressFace {...props} /> : <LinkFace {...props} />
}
