import { cn } from '@/shared/lib'
import { Spinner } from './primitives/spinner'

export function StatusMark({ busy, tone }: { busy: boolean; tone: string }) {
  return (
    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
      {busy ? (
        <Spinner className="text-muted-foreground" />
      ) : (
        <span className={cn('size-2 shrink-0 rounded-pill', tone)} />
      )}
    </span>
  )
}
