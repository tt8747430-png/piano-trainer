import { cn } from './lib/cn'

const SIZES = { page: 'size-16', bar: 'size-7' } as const

export function AppLogo({ at = 'page' }: { at?: keyof typeof SIZES }) {
  return (
    <img
      src="/favicon.svg"
      alt=""
      width={64}
      height={64}
      className={cn('shrink-0 rounded-[22%]', SIZES[at])}
    />
  )
}
