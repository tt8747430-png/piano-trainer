import { Button, ScreenHeader } from '@piano/ui'
import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettingsDialog } from '../model/dialog-context'
import { useFoundRow } from '../model/use-found-row'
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
  useFoundRow()
  if (dialog) {
    const parent = settingsParentOf(dialog.path)
    const back = parent ? t('dialog.back', { page: t(PARENT_TITLE[parent]) }) : null
    return (
      <div className="flex flex-col gap-7">
        <div className="-mb-3 flex min-h-10 items-center gap-2">
          {parent && back ? (
            <Button
              tone="ghost"
              icon={ChevronLeft}
              label={back}
              className="-ms-3"
              render={
                <Link
                  {...(parent === '/admin/groups'
                    ? { to: '/admin/$section', params: { section: 'groups' } }
                    : { to: parent })}
                />
              }
            />
          ) : null}
          <h2 className="section-title min-w-0 flex-1">{title}</h2>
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
        column="until-laptop"
        title={title}
        titleStyle={lead === undefined ? 'bar' : 'on-page'}
        back
        tools={actions}
      />
      <div className="page-column flex flex-col gap-4">
        {lead === undefined ? null : (
          <>
            {lead}
            <h1 className="text-3xl/tight font-semibold tracking-title text-balance">{title}</h1>
          </>
        )}
        <div className="flex min-w-0 flex-col gap-6 pb-8">{children}</div>
      </div>
    </div>
  )
}
