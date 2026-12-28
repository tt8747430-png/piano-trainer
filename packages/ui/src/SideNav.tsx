import { Fragment, useEffect, useRef, type ReactElement, type ReactNode } from 'react'

const LINK =
  'flex min-h-11 items-center px-5 text-subhead text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-foreground aria-[current=page]:font-semibold aria-[current=page]:text-background lg:min-h-9'

export interface SideNavPart<Id extends string> {
  readonly title?: string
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
    <nav ref={nav} aria-label={label} className="flex flex-col gap-5 py-4">
      {parts.map(({ title, items }) => (
        <div key={title ?? ''}>
          {title ? (
            <h2 className="px-5 pb-1 font-sans text-footnote font-semibold">{title}</h2>
          ) : null}
          {items.map((item) => (
            <Fragment key={item.id}>
              {link(item.id, { className: LINK, children: item.label })}
            </Fragment>
          ))}
        </div>
      ))}
    </nav>
  )
}
