import { ItemPicture } from '@piano/ui/music'
import { Music } from 'lucide-react'

export function SongHead({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sand' }} size="row" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-lg/[1.2] font-semibold">{title}</span>
        <span className="truncate text-sm text-muted-foreground tabular-nums">{detail}</span>
      </div>
    </div>
  )
}
