import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { Suspense, useState } from 'react'
import type { AdminCounts } from '../model/dialog-context'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { cn } from '@piano/ui/lib'
import { hasTouch } from '@/shared/lib'
import { SearchField } from '@piano/ui'
import type { SettingsPlace } from '../model/sections'
import { AccountCard } from './AccountCard'
import { AdminNav, AdminNavLink } from './AdminEntries'
import { NAV_HEAD, NAV_ROW } from './nav-look'
import { settingsGroupsFor, useFoundSettings } from '@/features/find-settings'
import { NoSettingsFound } from './FoundSettings'

function NavFound({ query, place }: { query: string; place: SettingsPlace | null }) {
  const { t } = useTranslation(['settings', 'common', 'account'])
  const found = useFoundSettings(query)
  if (found.length === 0) return <NoSettingsFound />
  return found.map((page) => {
    const Icon = page.icon
    return (
      <section key={page.to} aria-label={t(page.title)} className="flex flex-col gap-0.5">
        <Link
          to={page.to}
          data-active={place?.kind === 'page' && place.to === page.to ? '' : undefined}
          className={NAV_ROW}
        >
          <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{t(page.title)}</span>
        </Link>
        {page.settings.map((setting) => (
          <Link
            key={setting.label}
            to={setting.to ?? page.to}
            className={cn(NAV_ROW, 'h-auto min-h-10 py-2 ps-10.5 text-muted-foreground')}
          >
            {t(setting.label)}
          </Link>
        ))}
      </section>
    )
  })
}

export function SettingsNav({
  place,
  counts,
}: {
  place: SettingsPlace | null
  counts: AdminCounts
}) {
  const { t } = useTranslation('settings')
  const { account } = useAccount()
  const { status } = useAppUpdate()
  const [query, setQuery] = useState('')
  if (place?.kind === 'admin')
    return (
      <>
        <Link to="/settings/general" className={NAV_ROW}>
          <ChevronLeft aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          {t('title')}
        </Link>
        <Suspense fallback={null}>
          <AdminNav section={place.section} counts={counts} />
        </Suspense>
      </>
    )
  const wanted = query.trim()
  return (
    <>
      <SearchField
        label={t('dialog.searchLabel')}
        hint={t('dialog.search')}
        value={query}
        onChange={setQuery}
        surface="sidebar"
      />
      {wanted ? null : <AccountCard current={place?.kind === 'account'} plain />}
      {wanted ? <NavFound query={query} place={place} /> : null}
      {(wanted ? [] : settingsGroupsFor(hasTouch())).map((group) => (
        <section key={group.title} className="flex flex-col gap-0.5">
          <h3 className={NAV_HEAD}>{t(group.title)}</h3>
          {group.pages.map((page) => {
            const Icon = page.icon
            return (
              <Link
                key={page.to}
                to={page.to}
                data-active={place?.kind === 'page' && place.to === page.to ? '' : undefined}
                className={NAV_ROW}
              >
                <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{t(page.title)}</span>
                {page.to === '/settings/general' && status === 'ready' ? (
                  <span className="text-footnote text-muted-foreground">
                    {t('about.update.ready')}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </section>
      ))}
      {account?.role === 'admin' && !wanted ? (
        <Suspense fallback={null}>
          <AdminNavLink />
        </Suspense>
      ) : null}
    </>
  )
}
