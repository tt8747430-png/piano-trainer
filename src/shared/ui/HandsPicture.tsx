import { Hand as HandIcon } from 'lucide-react'
import { cn } from '@piano/ui/lib'
import type { Hand } from '@/shared/lib/music'
import type { Hands } from '@/shared/lib/schedule'

export function HandSwatch({ hand }: { hand: Hand }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2.5 shrink-0 rounded-key-black',
        hand === 'rh' ? 'bg-hand-rh' : 'border-2 border-hand-lh bg-hand-lh-wash',
      )}
    />
  )
}

export function HandsPicture({ hands }: { hands: Hands }) {
  if (hands === 'both')
    return (
      <span aria-hidden className="-mx-0.75 flex">
        <HandIcon className="size-4.25 -scale-x-100" />
        <HandIcon className="size-4.25" />
      </span>
    )
  return <HandIcon aria-hidden className={cn('size-5.5', hands === 'lh' && '-scale-x-100')} />
}
