import { ItemPicture, type Tile } from '@piano/ui/music'

export function RunHead({ tile, title, detail }: { tile: Tile; title: string; detail: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ItemPicture picture={{ kind: 'icon', ...tile }} size="row" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-lg/tight font-semibold text-pretty">{title}</span>
        <span className="truncate text-sm text-muted-foreground tabular-nums">{detail}</span>
      </div>
    </div>
  )
}
