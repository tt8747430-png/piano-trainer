import type { Tile } from '@piano/ui/music'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn, unbroken } from '@piano/ui/lib'
import { PAINT } from '@piano/ui'

export function PageCard({
  title,
  detail,
  tile,
  link,
}: {
  title: string
  detail: string
  tile: Tile
  link: ReactElement
}) {
  const Icon = tile.icon
  const Picture = tile.picture
  return useRender({
    defaultTagName: 'a',
    render: link,
    props: {
      className: 'flex min-h-44 min-w-0 flex-1 flex-col gap-3 card p-4 reacts',
      children: (
        <>
          <span
            aria-hidden
            className={cn(
              'grid size-24 place-items-center overflow-hidden rounded-window',
              'picture-edge',
              PAINT[tile.paint].full,
              PAINT[tile.paint].onFull,
            )}
          >
            {Picture ? (
              <Picture className="size-full" />
            ) : (
              <Icon className="size-9" strokeWidth={1.75} />
            )}
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-base leading-natural font-semibold wrap-break-word hyphens-long-words">
              {unbroken(title)}
            </span>
            <span className="text-sm leading-natural text-pretty text-muted-foreground tabular-nums">
              {unbroken(detail)}
            </span>
          </span>
        </>
      ),
    },
  })
}
