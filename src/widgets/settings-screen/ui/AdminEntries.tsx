import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { Group, Row } from '@piano/ui'
import type { AdminCounts } from '../model/dialog-context'
import {
  ADMIN_ENTRY,
  ADMIN_PICTURES,
  ADMIN_SECTIONS,
  DESIGN_SYSTEM_ENTRY,
  type AdminSection,
} from '../model/sections'
import { NAV_HEAD, NAV_ROW } from './nav-look'

export function AdminNav({
  section: current,
  counts,
}: {
  section: AdminSection | null
  counts: AdminCounts
}) {
  const { t } = useTranslation('admin')
  return (
    <section className="flex flex-col gap-0.5">
      <h3 className={NAV_HEAD}>{t('title')}</h3>
      {ADMIN_SECTIONS.map((section) => {
        const Icon = ADMIN_PICTURES[section].icon
        return (
          <Link
            key={section}
            to="/admin/$section"
            params={{ section }}
            data-active={current === section ? '' : undefined}
            className={NAV_ROW}
          >
            <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">{t(`sections.${section}`)}</span>
            {counts[section] ? (
              <span className="text-footnote text-muted-foreground tabular-nums">
                {counts[section]}
              </span>
            ) : null}
          </Link>
        )
      })}
      <Link to="/docs/design-system" className={NAV_ROW}>
        <DESIGN_SYSTEM_ENTRY.icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1">{t('designSystem')}</span>
      </Link>
    </section>
  )
}

export function AdminNavLink() {
  const { t } = useTranslation('admin')
  const Icon = ADMIN_ENTRY.icon
  return (
    <Link to="/admin" className={cn(NAV_ROW, 'mt-auto')}>
      <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
      {t('title')}
    </Link>
  )
}

export function AdminRow() {
  const { t } = useTranslation('admin')
  return (
    <Group>
      <Row
        as="link"
        title={t('title')}
        icon={ADMIN_ENTRY.icon}
        paint={ADMIN_ENTRY.paint}
        render={<Link to="/admin" />}
      />
    </Group>
  )
}
