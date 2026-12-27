import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { FOUNDATION_IDS, GROUP_IDS, GROUPS, type DesignPageId } from '../model/pages'
import { PageLink } from './PageLink'
import { usePageTitle } from './use-page-title'

const NAV_LINK =
  'flex min-h-11 items-center px-5 text-subhead text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-foreground aria-[current=page]:font-semibold aria-[current=page]:text-background lg:min-h-9'

export function SiteNav({ page, onGo }: { page: DesignPageId | null; onGo?: () => void }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    nav.current?.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest' })
  }, [page])
  const parts: readonly { title: string; pages: readonly DesignPageId[] }[] = [
    { title: t('foundations'), pages: FOUNDATION_IDS },
    ...GROUP_IDS.map((group) => ({ title: t(`pages.${group}.title`), pages: GROUPS[group] })),
  ]
  return (
    <nav ref={nav} aria-label={t('title')} className="flex flex-col gap-5 py-4">
      <Link
        to="/docs/design-system"
        activeOptions={{ exact: true }}
        className={NAV_LINK}
        {...(onGo ? { onClick: onGo } : {})}
      >
        {t('overview')}
      </Link>
      {parts.map(({ title, pages }) => (
        <div key={title}>
          <h2 className="px-5 pb-1 font-sans text-footnote font-semibold">{title}</h2>
          {pages.map((each) => (
            <PageLink key={each} page={each} className={NAV_LINK} onClick={onGo}>
              {titleOf(each)}
            </PageLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
