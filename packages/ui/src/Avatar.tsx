import { UserRound } from 'lucide-react'
import { useState } from 'react'
import { cn } from './lib/cn'
import { BUILT_IN_AVATARS, isBuiltInAvatar } from './avatars'
import { PAINT } from './paint'

const SIZE = {
  small: 'size-6 text-xs',
  medium: 'size-9 text-base',
  large: 'size-12 text-xl',
  huge: 'size-18 text-4xl',
} as const

const isAddress = (picture: string) => /^(https?:|blob:|data:)/.test(picture)

export function Avatar({
  name,
  size,
  picture,
  className,
}: {
  name: string | null
  size: keyof typeof SIZE
  picture?: string | null
  className?: string
}) {
  const [unloaded, setUnloaded] = useState<string | null>(null)
  const initial = name ? (Array.from(name.trim())[0] ?? '').toLocaleUpperCase() : ''
  const builtIn = isBuiltInAvatar(picture) ? BUILT_IN_AVATARS[picture] : null
  const Icon = builtIn?.icon
  return (
    <span
      aria-hidden
      data-slot="avatar"
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-full leading-none font-semibold',
        builtIn
          ? cn(PAINT[builtIn.paint].fill, PAINT[builtIn.paint].ink)
          : initial
            ? 'bg-tint-yellow text-tint-yellow-text'
            : 'bg-muted text-muted-foreground',
        SIZE[size],
        className,
      )}
    >
      {picture && isAddress(picture) && picture !== unloaded ? (
        <img
          src={picture}
          alt=""
          className="size-full object-cover"
          onError={() => setUnloaded(picture)}
        />
      ) : Icon ? (
        <Icon className="size-[55%]" />
      ) : (
        initial || <UserRound className="size-[55%]" />
      )}
    </span>
  )
}
