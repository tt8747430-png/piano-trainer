import { ChevronRight } from 'lucide-react'
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'

const LINK =
  'flex min-h-11 scroll-my-16 items-center px-5 text-subhead text-muted-foreground hover:bg-muted hover:text-foreground active:bg-pressed aria-[current=page]:bg-chosen aria-[current=page]:font-semibold aria-[current=page]:text-chosen-foreground aria-[current=page]:shadow-[inset_3px_0_0_var(--chosen-edge)] focus-visible:-outline-offset-3 lg:min-h-9'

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
  useEffect(() => {
    nav.current?.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' })
  }, [current])
  return (
    <nav ref={nav} aria-label={label} className="flex flex-col py-4">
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
  const id = useId()
  const [open, setOpen] = useState(startsOpen || holdsCurrent)
  const [heldCurrent, setHeldCurrent] = useState(holdsCurrent)
  if (heldCurrent !== holdsCurrent) {
    setHeldCurrent(holdsCurrent)
    if (holdsCurrent) setOpen(true)
  }
  return (
    <div className="data-open:pb-3" data-open={open ? '' : undefined}>
      <h2 className="font-sans">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="group/part flex min-h-11 w-full cursor-pointer items-center gap-2 px-5 text-start text-subhead font-semibold hover:bg-muted active:bg-pressed focus-visible:-outline-offset-3 lg:min-h-9"
        >
          <span className="min-w-0 flex-1">{title}</span>
          <span
            aria-hidden
            className="text-footnote font-normal text-muted-foreground tabular-nums"
          >
            {count}
          </span>
          <ChevronRight
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-quick ease-out group-aria-expanded/part:rotate-90"
          />
        </button>
      </h2>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  )
}
