import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { OpensMark } from './NavMarks'

export function PractiseRows({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="section-head">{title}</h3>
      <ul className="card overflow-hidden">{children}</ul>
    </section>
  )
}

export function PractiseRow(props: {
  title: string
  detail: string
  render: useRender.RenderProp
}) {
  return (
    <li>
      <PlayRow {...props} />
    </li>
  )
}

export function PlayRow({
  title,
  detail,
  render,
  here = false,
}: {
  title: string
  detail: string
  render: useRender.RenderProp
  here?: boolean
}) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className:
          'flex min-h-19 w-full items-center gap-3 px-4 py-2 text-start text-foreground no-underline shadow-[inset_0_-1px_0_var(--color-border)] hover:bg-muted/50 focus-visible:-outline-offset-3',
      },
      {
        children: (
          <>
            <span className="grid size-9 flex-none place-items-center rounded-pill bg-muted text-foreground">
              <Play aria-hidden className="size-3.5 fill-current" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-base leading-[normal] font-semibold">{title}</span>
              <span
                className={
                  here
                    ? 'text-sm leading-snug text-pretty text-muted-foreground'
                    : 'truncate text-sm leading-[normal] text-muted-foreground'
                }
              >
                {detail}
              </span>
            </span>
            {here ? null : <OpensMark />}
          </>
        ),
      },
    ),
  })
}
