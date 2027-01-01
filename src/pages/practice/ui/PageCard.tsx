import { ItemPicture, type Tile } from '@piano/ui/music'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { unbroken } from '@piano/ui/lib'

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
  return useRender({
    defaultTagName: 'a',
    render: link,
    props: {
      className: 'flex min-h-44 min-w-0 flex-1 flex-col gap-3 card p-4 reacts',
      children: (
        <>
          <ItemPicture picture={{ kind: 'icon', ...tile }} size="large" />
          <span className="flex flex-col gap-1">
            <span className="text-base leading-tight font-semibold wrap-break-word hyphens-long-words">
              {unbroken(title)}
            </span>
            <span className="text-sm leading-tight text-pretty text-muted-foreground tabular-nums">
              {unbroken(detail)}
            </span>
          </span>
        </>
      ),
    },
  })
}
