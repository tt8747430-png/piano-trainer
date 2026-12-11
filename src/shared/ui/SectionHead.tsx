import { useRender } from '@base-ui/react/use-render'
import type { ReactNode } from 'react'

export const HEADED_SECTION = 'flex flex-col gap-2 pt-4'

export function SectionHead({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 id={id} className="font-sans text-xl leading-6 font-bold">
        {title}
      </h2>
      {children}
    </div>
  )
}

export function SeeAll({
  label,
  render,
  onClick,
}: {
  label: string
  render?: useRender.RenderProp
  onClick?: () => void
}) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: {
      type: render ? undefined : 'button',
      onClick,
      className:
        '-mt-4 -mb-2 -mr-1 inline-flex min-h-11 min-w-11 items-end justify-end px-1 pb-2 text-subhead font-semibold text-link hover:underline',
      children: label,
    },
  })
}
