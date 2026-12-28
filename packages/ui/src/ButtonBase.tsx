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
} from './button-look'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { filled } from './filled'
import { cn } from './lib/cn'
import { Button as PlainButton, buttonVariants } from './primitives/button'
import { Spinner } from './primitives/spinner'
import { ToolbarItem } from './primitives/toolbar'

export type ButtonIcon = LucideIcon | ReactElement

type Named =
  | {
      children: ReactNode
      label?: string
      icon?: ButtonIcon
      drags?: undefined
      leaves?: undefined
    }
  | { children?: undefined; label: string; icon: ButtonIcon; drags?: undefined; leaves?: undefined }
  | { children?: undefined; label: string; icon?: undefined; drags: true; leaves?: undefined }
  | {
      children?: undefined
      label?: string | undefined
      icon?: undefined
      drags?: undefined
      leaves: 'back' | 'close'
    }

interface Look {
  tone?: ButtonTone
  size?: ButtonSize
  wide?: boolean
  wraps?: boolean
}

type NamedHere = 'aria-label' | 'aria-pressed' | 'aria-busy' | 'children'

type Press = {
  render?: undefined
  pressed?: boolean
  waiting?: boolean
  reason?: string
} & Omit<ComponentProps<'button'>, NamedHere>

type Go = {
  render: ReactElement
  pressed?: undefined
  waiting?: undefined
  reason?: undefined
} & Omit<ComponentProps<'a'>, NamedHere>

export type ButtonProps = Named & Look & (Press | Go)

interface Paint {
  fill?: string | undefined
  main?: boolean
}

interface Marked {
  marked?: boolean | undefined
}

function lookOf(
  {
    children,
    label,
    tone,
    size = 'default',
    wide = false,
    wraps = false,
    fill,
    main = false,
  }: LookProps,
  place: ButtonPlace,
  { pressed = false, off = false }: { pressed?: boolean; off?: boolean },
) {
  const words = children !== undefined
  const large = size === 'large' || wide
  const leads = main || tone === 'primary'
  const face = buttonFace({ place, tone, fill, words, pressed, off })
  const tip = label ?? (inPageToolbar(place) && typeof children === 'string' ? children : undefined)
  return {
    variant: face.variant,
    size: words ? (large ? 'lg' : 'default') : large ? 'icon-lg' : 'icon',
    className: cn(buttonShape({ place, main: leads, words, wide, wraps }), face.className),
    main: leads,
    tip,
  } as const
}

type LookProps = Look & Paint & { children?: ReactNode; label?: string; icon?: ButtonIcon }

function Contents({
  icon: Icon,
  children,
  place,
  main,
}: {
  icon: ButtonIcon | undefined
  children: ReactNode
  place: ButtonPlace
  main: boolean
}) {
  const drawn = isValidElement(Icon)
  const bar = inPageToolbar(place)
  return (
    <>
      {drawn ? (
        <span
          aria-hidden
          className={cn(
            'inline-flex shrink-0 items-center',
            bar && 'h-6 text-lg leading-none font-semibold tabular-nums',
            place === 'header' && children !== undefined && 'order-last',
          )}
        >
          {Icon}
        </span>
      ) : Icon ? (
        <Icon aria-hidden className={filled(Icon)} />
      ) : null}
      {bar && children !== undefined ? (
        <span
          className={cn(
            'max-w-full',
            place === 'header'
              ? 'truncate'
              : 'line-clamp-2 leading-tight text-balance whitespace-normal',
            place === 'header' && !main && Icon && '@max-4xl/head:sr-only',
          )}
        >
          {children}
        </span>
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
  tone,
  size,
  wide,
  wraps,
  fill,
  main,
  marked,
  pressed,
  waiting = false,
  reason,
  disabled = false,
  title,
  className,
  ...native
}: LookProps & Press & Marked) {
  const place = use(ButtonPlaceContext)
  const reasonId = useId()
  const off = disabled || Boolean(reason)
  const look = lookOf({ children, label, tone, size, wide, wraps, fill, main }, place, {
    pressed,
    off,
  })
  const why = reason && children === undefined && label ? [label, reason].join(': ') : reason
  const contents = (
    <Contents icon={icon} place={place} main={look.main}>
      {children}
    </Contents>
  )
  return (
    <PlainButton
      {...native}
      variant={look.variant}
      size={look.size}
      aria-label={label}
      aria-pressed={pressed ?? marked}
      aria-busy={waiting || undefined}
      {...(reason ? { 'aria-describedby': reasonId } : {})}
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
  tone,
  size,
  wide,
  wraps,
  fill,
  main,
  render,
  title,
  className,
  ...native
}: LookProps & Go) {
  const place = use(ButtonPlaceContext)
  const look = lookOf({ children, label, tone, size, wide, wraps, fill, main }, place, {})
  const link = useRender({
    defaultTagName: 'a',
    render,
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
          <Contents icon={icon} place={place} main={look.main}>
            {children}
          </Contents>
        ),
      },
      native,
    ),
  })
  return <ToolbarItem link>{link}</ToolbarItem>
}

export function ButtonBase(props: Named & Look & Paint & ((Press & Marked) | Go)) {
  return props.render === undefined ? <PressFace {...props} /> : <LinkFace {...props} />
}
