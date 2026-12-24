import { Link } from '@tanstack/react-router'
import { ChevronLeft, ShieldUser } from 'lucide-react'
import { useState } from 'react'
import type { AdminCounts } from '../model/dialog-context'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { useAppUpdate } from '@/shared/lib/app-update'
import { cn } from '@/shared/lib'
import { SearchField } from '@/shared/ui'
import {
  ADMIN_PICTURES,
  ADMIN_SECTIONS,
  SETTINGS_GROUPS,
  type SettingsPlace,
} from '../model/sections'
import { AccountCard } from './AccountCard'
import { useFoundSettings } from '../model/use-found-settings'
import { NoSettingsFound } from './FoundSettings'

const ROW =
  'flex h-10 w-full items-center gap-3 rounded-thumb px-3 text-subhead choice focus-visible:-outline-offset-3 data-active:font-semibold'

const HEAD = 'px-3 pb-1 font-sans text-footnote leading-natural font-semibold text-muted-foreground'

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
          className={ROW}
        >
          <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{t(page.title)}</span>
        </Link>
        {page.settings.map((setting) => (
          <Link
            key={setting.label}
            to={setting.to ?? page.to}
            className={cn(ROW, 'h-auto min-h-10 py-2 ps-10.5 text-muted-foreground')}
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
  const { t } = useTranslation(['settings', 'admin'])
  const { account } = useAccount()
  const { status } = useAppUpdate()
  const [query, setQuery] = useState('')
  if (place?.kind === 'admin')
    return (
      <>
        <Link to="/settings/general" className={ROW}>
          <ChevronLeft aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          {t('settings:title')}
        </Link>
        <section className="flex flex-col gap-0.5">
          <h3 className={HEAD}>{t('admin:title')}</h3>
          {ADMIN_SECTIONS.map((section) => {
            const Icon = ADMIN_PICTURES[section].icon
            return (
              <Link
                key={section}
                to="/admin/$section"
                params={{ section }}
                data-active={place.section === section ? '' : undefined}
                className={ROW}
              >
                <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">{t(`admin:sections.${section}`)}</span>
                {counts[section] ? (
                  <span className="text-footnote text-muted-foreground tabular-nums">
                    {counts[section]}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </section>
      </>
    )
  const wanted = query.trim()
  return (
    <>
      <SearchField
        label={t('settings:dialog.searchLabel')}
        hint={t('settings:dialog.search')}
        value={query}
        onChange={setQuery}
        surface="sidebar"
      />
      {wanted ? null : <AccountCard current={place?.kind === 'account'} plain />}
      {wanted ? <NavFound query={query} place={place} /> : null}
      {(wanted ? [] : SETTINGS_GROUPS).map((group) => (
        <section key={group.title} className="flex flex-col gap-0.5">
          <h3 className={HEAD}>{t(`settings:${group.title}`)}</h3>
          {group.pages.map((page) => {
            const Icon = page.icon
            return (
              <Link
                key={page.to}
                to={page.to}
                data-active={place?.kind === 'page' && place.to === page.to ? '' : undefined}
                className={ROW}
              >
                <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{t(`settings:${page.title}`)}</span>
                {page.to === '/settings/general' && status === 'ready' ? (
                  <span className="text-footnote text-muted-foreground">
                    {t('settings:about.update.ready')}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </section>
      ))}
      {account?.role === 'admin' && !wanted ? (
        <Link to="/admin" className={cn(ROW, 'mt-auto')}>
          <ShieldUser aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          {t('admin:title')}
        </Link>
      ) : null}
    </>
  )
}
