import { Mic, MicVocal } from 'lucide-react'
import type { ReactNode } from 'react'
import type { TrackId } from '@/features/practice'
import { cn } from '@/shared/lib'
import { isSingleStaff } from '@/shared/lib/notation'
import { KeysIcon } from '@/shared/ui'

export function PartGlyph({ id }: { id: TrackId }) {
  const Glyph = id === 'recording' ? MicVocal : isSingleStaff(id) ? Mic : KeysIcon
  return <Glyph aria-hidden className="me-2 size-5 shrink-0 text-muted-foreground" />
}

export function PartToggle({
  label,
  on,
  onPress,
  children,
}: {
  label: string
  on: boolean | 'mixed'
  onPress: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onPress}
      className={cn(
        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-pill',
        on === 'mixed'
          ? 'bg-chosen text-foreground'
          : on
            ? 'bg-foreground text-background'
            : 'text-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}
