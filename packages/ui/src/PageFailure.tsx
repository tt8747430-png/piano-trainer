import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { useRouteShell } from './route-shell'
import { ScreenHeader } from './ScreenHeader'
import { StatusMessage } from './StatusMessage'
import { usePageHeading } from './use-page-heading'

const WORDS = {
  missing: { title: 'notFound.title', line: 'notFound.line' },
  failed: { title: 'errors.title', line: 'errors.failed' },
  offline: { title: 'errors.offlineTitle', line: 'errors.offline' },
} as const

export function PageFailure({
  kind,
  title,
  description,
  children,
}: {
  kind: keyof typeof WORDS
  title?: string
  description?: string
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const name = title ?? t(WORDS[kind].title)
  const shell = useRouteShell()
  const embedded = useEmbeddedPage()
  const heading = usePageHeading<HTMLHeadingElement>(name)
  useEffect(() => {
    if (!shell) return
    shell.showing(true)
    return () => shell.showing(false)
  }, [shell])
  return (
    <>
      {shell ? (
        <ScreenHeader title={name} titleStyle="on-page" tools={shell.tools} />
      ) : (
        <h1 {...heading} className="sr-only">
          {name}
        </h1>
      )}
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center',
          shell
            ? '-mb-6 min-h-[calc(100dvh-env(safe-area-inset-top)-9.5rem)] lg:-mb-12 lg:min-h-[calc(100dvh-3.5rem)]'
            : !embedded && 'min-h-[calc(100dvh-10rem)]',
        )}
      >
        <StatusMessage
          kind={kind}
          title={name}
          description={description ?? t(WORDS[kind].line)}
          action={children}
        />
      </div>
    </>
  )
}
