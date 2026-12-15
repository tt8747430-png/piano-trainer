import { useRender } from '@base-ui/react/use-render'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib'
import { OpensMark } from './NavMarks'
import { ROW_BODY, ROW_FLAT, ROW_LIBRARY_FACE } from './library-row-class'
import type { Paint } from './paint'
import { RowFace } from './RowFace'
import type { PagePicture } from './PagePictures'
import { TileMark } from './TileMark'

export function PlaceRow({
  icon,
  picture,
  paint,
  title,
  detail,
  folder = false,
  render,
}: {
  icon: LucideIcon
  picture?: PagePicture | undefined
  paint: Paint
  title: string
  detail?: string | undefined
  folder?: boolean
  render: useRender.RenderProp
}) {
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: {
      className: cn(
        ROW_BODY,
        ROW_LIBRARY_FACE,
        folder ? '[--row-min:4rem]' : '[--row-min:5rem] pl-3',
      ),
      children: (
        <>
          <TileMark large icon={icon} picture={picture} paint={paint} />
          <RowFace title={title} detail={detail} />
          <OpensMark className="mr-3" />
        </>
      ),
    },
  })
  return (
    <li className="min-w-0">
      <div className={cn(ROW_FLAT, 'has-[>a:hover]:bg-muted')}>{link}</div>
    </li>
  )
}
