import { Hand as HandIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import type { Hand } from '@/shared/lib/music'
import type { Hands } from '@/shared/lib/schedule'
import { Segmented } from './Segmented'

const ORDER: readonly Hands[] = ['lh', 'both', 'rh']

function HandSwatch({ hand, className }: { hand: Hand; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2.5 shrink-0 rounded-key-black',
        hand === 'rh' ? 'bg-hand-rh' : 'border-2 border-hand-lh bg-hand-lh-wash',
        className,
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

export function HandsSegmented({
  label,
  value,
  onChange,
  hands = ORDER,
  painted = false,
}: {
  label: string
  value: Hands
  onChange: (hands: Hands) => void
  hands?: readonly Hands[]
  painted?: boolean
}) {
  const { t } = useTranslation('common')
  const options = ORDER.filter((each) => hands.includes(each)).map((each) => ({
    value: each,
    label: t(`handsShort.${each}`),
    icon: painted ? (
      <span className="flex gap-0.5">
        {each === 'both' ? (
          <>
            <HandSwatch hand="lh" />
            <HandSwatch hand="rh" />
          </>
        ) : (
          <HandSwatch hand={each} />
        )}
      </span>
    ) : undefined,
  }))
  return <Segmented label={label} value={value} options={options} onChange={onChange} />
}
