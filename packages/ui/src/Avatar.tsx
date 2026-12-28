import { UserRound } from 'lucide-react'
import { cn } from './lib/cn'
import { BUILT_IN_AVATARS, isBuiltInAvatar } from './avatars'
import { PAINT } from './paint'

const SIZE = {
  icon: 'size-6 text-sm lg:size-5 lg:text-xs',
  tree: 'size-6 text-xs',
  byline: 'size-11 text-lg',
  feed: 'size-6 text-xs font-bold',
  person: 'size-12 text-[1.1875rem] font-bold',
  row: 'size-13 text-2xl',
  hero: 'size-19 text-4xl',
  account: 'size-16 text-3xl',
  nav: 'size-9 text-base',
  stack: '-me-1.5 size-8 text-sm ring-2 ring-card',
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
  const initial = name ? (Array.from(name.trim())[0] ?? '').toLocaleUpperCase() : ''
  const builtIn = isBuiltInAvatar(picture) ? BUILT_IN_AVATARS[picture] : null
  const Icon = builtIn?.icon
  return (
    <span
      aria-hidden
      data-slot="avatar"
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-full font-display leading-none font-semibold',
        builtIn
          ? cn(PAINT[builtIn.paint].fill, PAINT[builtIn.paint].ink)
          : initial
            ? 'bg-tint-yellow text-tint-yellow-text'
            : 'bg-muted text-muted-foreground',
        SIZE[size],
        className,
      )}
    >
      {picture && isAddress(picture) ? (
        <img src={picture} alt="" className="size-full object-cover" />
      ) : Icon ? (
        <Icon className="size-[55%]" />
      ) : (
        initial || <UserRound className="size-[55%]" />
      )}
    </span>
  )
}
