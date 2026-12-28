import type { ReactNode } from 'react'

const MARK = /<(\/?)(\d+)(\/?)>/g

interface Open {
  readonly n: string
  readonly nodes: ReactNode[]
}

export function ShownText({ text, shown }: { text: string; shown: ReadonlyMap<number, string> }) {
  const root: ReactNode[] = []
  const open: Open[] = []
  const into = () => open.at(-1)?.nodes ?? root
  let at = 0
  let key = 0
  for (const match of text.matchAll(MARK)) {
    const [whole, closing, n = '', self] = match
    if (match.index > at) into().push(text.slice(at, match.index))
    at = match.index + whole.length
    key += 1
    if (self && !closing) {
      into().push(
        <span
          key={key}
          className="mx-0.5 inline-flex h-6 items-center gap-1 rounded-control bg-muted px-2 align-[1px] text-footnote font-semibold whitespace-nowrap"
        >
          <span className="text-muted-foreground">{n}</span>
          {shown.get(Number(n)) ?? ''}
        </span>,
      )
    } else if (!closing) {
      open.push({ n, nodes: [] })
    } else {
      const done = open.pop()
      if (done)
        into().push(
          <span key={key} className="rounded-inner bg-muted py-px ps-1 pe-1.5">
            <span className="me-1 text-xs font-semibold text-muted-foreground">{done.n}</span>
            {done.nodes}
          </span>,
        )
    }
  }
  if (at < text.length) into().push(text.slice(at))
  for (const left of open.reverse()) root.push(...left.nodes)
  return <>{root}</>
}
