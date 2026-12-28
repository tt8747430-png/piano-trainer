import { BackButton, ScreenHeader } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsDialog } from '../model/dialog-context'
import { settingsParentOf } from '../model/sections'

const PARENT_TITLE = {
  '/settings/account': 'accountPage.title',
  '/settings/connect-piano': 'pages.keyboards',
  '/settings/general': 'pages.general',
  '/admin/groups': 'pages.adminGroups',
} as const

export function SettingsScreen({
  title,
  actions,
  lead,
  children,
}: {
  title: string
  lead?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  const { t } = useTranslation('settings')
  const dialog = useSettingsDialog()
  if (dialog) {
    const parent = settingsParentOf(dialog.path)
    const back = parent ? t('dialog.back', { page: t(PARENT_TITLE[parent]) }) : null
    return (
      <div className="settings-pane flex flex-col gap-7">
        <div className="-mb-3 flex min-h-10 items-center gap-2">
          {parent && back ? (
            <Link
              {...(parent === '/admin/groups'
                ? { to: '/admin/$section', params: { section: 'groups' } }
                : { to: parent })}
              aria-label={back}
              title={back}
              className="-ml-3 grid size-11 shrink-0 place-items-center rounded-control transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
            >
              <ChevronLeft aria-hidden className="size-5.5" />
            </Link>
          ) : null}
          <h2 className="min-w-0 flex-1 font-sans text-xl leading-tight font-semibold text-balance">
            {title}
          </h2>
          {actions}
        </div>
        {lead}
        {children}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <ScreenHeader
        column="always"
        title={title}
        titleStyle={lead === undefined ? 'bar' : 'on-page'}
        back={<BackButton />}
        tools={actions}
      />
      <div className="page-column flex flex-col gap-4">
        {lead === undefined ? null : (
          <>
            {lead}
            <h1 className="font-sans text-place/tight font-bold tracking-title text-balance">
              {title}
            </h1>
          </>
        )}
        <div className="flex min-w-0 flex-col gap-6 pb-8">{children}</div>
      </div>
    </div>
  )
}
