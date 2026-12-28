import { CircleAlert, CircleHelp, WifiOff } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { useRouteShell } from './route-shell'
import { ScreenHeader } from './ScreenHeader'
import { usePageHeading } from './use-page-heading'

type Mark = 'missing' | 'failed' | 'offline'

const MARKS: Record<Mark, ReactNode> = {
  missing: <CircleHelp aria-hidden className="size-6.5" />,
  failed: <CircleAlert aria-hidden className="size-6.5" />,
  offline: <WifiOff aria-hidden className="size-6.5" />,
}

export function RouteState({
  mark,
  title,
  line,
  alert = false,
  children,
}: {
  mark: Mark
  title: string
  line: string
  alert?: boolean
  children: ReactNode
}) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  const shell = useRouteShell()
  const embedded = useEmbeddedPage()
  useEffect(() => {
    if (!shell) return
    shell.showing(true)
    return () => shell.showing(false)
  }, [shell])
  const glyph = MARKS[mark]
  return (
    <>
      {shell ? <ScreenHeader title={title} titleOnPage tools={shell.tools} /> : null}
      <div
        role={alert ? 'alert' : undefined}
        className={cn(
          'flex flex-1 flex-col items-center justify-center p-6 text-center landscape-phone:py-2',
          shell
            ? '-mb-6 min-h-[calc(100dvh-env(safe-area-inset-top)-9.5rem)] lg:-mb-12 lg:min-h-[calc(100dvh-3.5rem)]'
            : !embedded && 'min-h-[calc(100dvh-10rem)]',
        )}
      >
        <span
          aria-hidden
          className="flex size-18 items-center justify-center rounded-card bg-tint-yellow text-foreground landscape-phone:size-12"
        >
          {glyph}
        </span>
        {shell ? (
          <p
            aria-hidden
            className="mt-4 landscape-phone:mt-2 font-sans text-lg font-bold text-balance"
          >
            {title}
          </p>
        ) : (
          <h1
            {...heading}
            className="mt-4 landscape-phone:mt-2 font-sans text-lg font-bold text-balance outline-none"
          >
            {title}
          </h1>
        )}
        <p className="mt-1 max-w-[340px] landscape-phone:max-w-none text-subhead/[1.45] text-pretty text-muted-foreground">
          {line}
        </p>
        <div className="mt-5 landscape-phone:mt-3 flex flex-wrap justify-center gap-2 *:h-12.5 *:rounded-control *:px-5 *:text-base *:font-bold large-text:*:h-auto large-text:*:min-h-12.5 large-text:*:max-w-full large-text:*:py-2 large-text:*:whitespace-normal">
          {children}
        </div>
      </div>
    </>
  )
}
