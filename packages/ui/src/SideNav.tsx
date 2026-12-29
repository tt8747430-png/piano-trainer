import { Collapsible } from '@base-ui/react/collapsible'
import { Fragment, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Chevron } from './Chevron'
import { useEmbeddedPage } from './lib/embedded-page'

const LINK =
  'flex min-h-11 scroll-my-16 items-center rounded-control px-3 text-sm text-muted-foreground reacts hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:chosen-look focus-visible:-outline-offset-3 lg:min-h-9'

export interface SideNavPart<Id extends string> {
  readonly title?: string
  readonly startsOpen?: boolean
  readonly items: readonly { readonly id: Id; readonly label: string }[]
}

export function SideNav<Id extends string>({
  label,
  parts,
  current,
  link,
}: {
  label: string
  parts: readonly SideNavPart<Id>[]
  current: Id
  link: (id: Id, props: { className: string; children: ReactNode }) => ReactElement
}) {
  const nav = useRef<HTMLElement>(null)
  const embedded = useEmbeddedPage()
  useEffect(() => {
    if (embedded) return
    nav.current?.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' })
  }, [current, embedded])
  return (
    <nav ref={nav} aria-label={label} className="flex flex-col px-1 py-4">
      {parts.map((part) => {
        const holdsCurrent = part.items.some((item) => item.id === current)
        const links = part.items.map((item) => (
          <Fragment key={item.id}>
            {link(item.id, { className: LINK, children: item.label })}
          </Fragment>
        ))
        if (!part.title) return <Fragment key="">{links}</Fragment>
        return (
          <FoldingPart
            key={part.title}
            title={part.title}
            count={part.items.length}
            holdsCurrent={holdsCurrent}
            startsOpen={part.startsOpen === true}
          >
            {links}
          </FoldingPart>
        )
      })}
    </nav>
  )
}

function FoldingPart({
  title,
  count,
  holdsCurrent,
  startsOpen,
  children,
}: {
  title: string
  count: number
  holdsCurrent: boolean
  startsOpen: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(startsOpen || holdsCurrent)
  const [heldCurrent, setHeldCurrent] = useState(holdsCurrent)
  if (heldCurrent !== holdsCurrent) {
    setHeldCurrent(holdsCurrent)
    if (holdsCurrent) setOpen(true)
  }
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="data-open:pb-3">
      <h2>
        <Collapsible.Trigger className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-control px-3 text-start text-sm font-semibold reacts focus-visible:-outline-offset-3 lg:min-h-9">
          <span className="min-w-0 flex-1">{title}</span>
          <span aria-hidden className="text-sm font-normal text-muted-foreground tabular-nums">
            {count}
          </span>
          <Chevron opens="down" />
        </Collapsible.Trigger>
      </h2>
      <Collapsible.Panel keepMounted>{children}</Collapsible.Panel>
    </Collapsible.Root>
  )
}
