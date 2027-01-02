import { loadStatusOf } from '@/features/edit-score'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, type Locale } from '@piano/ui/lib'
import {
  DraftActions,
  DraftStatus,
  PublishDraftButton,
  type ContentDraft,
} from '@/features/edit-score'
import { editsContent, useAccount } from '@/shared/lib/account'
import { Button, ScreenHeader, type EditingAction, StatusMessage, type WayBack } from '@piano/ui'
import { languageActions } from './language-actions'

export function DraftScreen<T>({
  draft,
  heading,
  layout = 'column',
  back,
  backTo,
  editorsOnly,
  editorsWhy,
  unreadable,
  language,
  edit,
  settings,
  toPublish,
  children,
}: {
  draft: ContentDraft<T>
  heading: string
  layout?: 'column' | 'form' | 'page'
  back: WayBack
  backTo: { link: ReactElement; label: string }
  editorsOnly: string
  editorsWhy?: string
  unreadable: string
  language?: { value: Locale; onChange: (locale: Locale) => void }
  edit?: EditingAction
  settings?: ReactNode
  toPublish?: ReactElement
  children: (initial: T) => ReactNode
}) {
  const { t: words } = useTranslation(['learn', 'common'])
  const { account, ready } = useAccount()
  const { load, value } = draft
  const editor = editsContent(account)
  const form = layout === 'form'
  const open = editor && load.state === 'ready' && !draft.missing
  const toBack = (
    <Button size="large" render={backTo.link}>
      {backTo.label}
    </Button>
  )
  const gate = !ready ? (
    <StatusMessage kind="loading" />
  ) : !editor ? (
    <StatusMessage kind="locked" title={editorsOnly} description={editorsWhy} action={toBack} />
  ) : draft.missing ? (
    <StatusMessage
      kind="missing"
      title={words('common:notFound.title')}
      description={words('common:notFound.line')}
      action={toBack}
    />
  ) : load.state === 'ready' ? null : (
    <StatusMessage
      kind={loadStatusOf(load)}
      onRetry={load.state === 'failed' && load.reason === 'offline' ? undefined : draft.reopen}
      action={load.state === 'failed' && load.reason === 'offline' ? toBack : undefined}
    />
  )
  return (
    <div className={cn('flex w-full flex-col pb-8', layout === 'page' ? 'max-lg:gap-4' : 'gap-4')}>
      <ScreenHeader
        title={heading}
        back={back}
        titleStyle={form ? 'on-page-phone' : 'on-page'}
        tools={
          open && toPublish ? (
            <>
              <DraftStatus draft={draft} className="me-1" />
              <DraftActions
                draft={draft}
                unreadable={unreadable}
                onReset={draft.reopen}
                toPublish={toPublish}
                more={language ? languageActions(language.value, language.onChange, words) : []}
              />
            </>
          ) : null
        }
        settings={open ? settings : undefined}
        edit={
          open && edit
            ? toPublish
              ? edit
              : {
                  ...edit,
                  publish: (
                    <PublishDraftButton
                      draft={draft}
                      unreadable={unreadable}
                      onReset={draft.reopen}
                    />
                  ),
                }
            : undefined
        }
      />
      {gate ? (
        <div className="-mt-2 lg:-mt-4">{gate}</div>
      ) : value !== undefined ? (
        <div
          key={draft.opened}
          className={cn(
            form && '-mt-2 lg:mt-2 lg:max-w-176',
            layout === 'column' && 'mx-auto w-full lg:max-w-3xl',
          )}
        >
          {children(value)}
        </div>
      ) : null}
    </div>
  )
}
