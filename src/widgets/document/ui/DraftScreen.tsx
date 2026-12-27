import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import {
  DraftActions,
  DraftStatus,
  PublishWord,
  type ContentDraft,
  DraftGate,
} from '@/features/edit-score'
import type { Locale } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { ButtonLink } from '@piano/ui'
import { NotOpen, ScreenHeader, type EditAction } from '@/shared/ui'
import { languageActions } from './LanguageChoice'

export function DraftScreen<T>({
  draft,
  heading,
  form = false,
  title,
  back,
  backTo,
  editorsOnly,
  editorsWhy,
  unreadable,
  language,
  edit,
  settings,
  toPublish,
  oneTap = false,
  children,
}: {
  draft: ContentDraft<T>
  heading: string
  form?: boolean
  title: string
  back: ReactNode
  backTo: { link: ReactElement; label: string }
  editorsOnly: string
  editorsWhy?: string
  unreadable: string
  language?: { value: Locale; onChange: (locale: Locale) => void }
  edit?: EditAction
  settings?: ReactNode
  toPublish?: { readonly link: ReactElement; readonly open: () => void }
  oneTap?: boolean
  children: (initial: T) => ReactNode
}) {
  const { t: words } = useTranslation('learn')
  const { account } = useAccount()
  const { load } = draft
  const editor = editsContent(account)
  const open = editor && load.state === 'ready'
  const gate = !editor ? (
    <NotOpen line={editorsOnly} {...(editorsWhy ? { why: editorsWhy } : {})}>
      <ButtonLink render={backTo.link}>{backTo.label}</ButtonLink>
    </NotOpen>
  ) : load.state === 'ready' ? null : (
    <DraftGate
      load={load}
      reopen={draft.reopen}
      back={<ButtonLink render={backTo.link}>{backTo.label}</ButtonLink>}
    />
  )
  return (
    <div className={cn('flex w-full flex-col gap-4 pb-8', !form && 'mx-auto max-w-3xl')}>
      <ScreenHeader
        title={heading}
        back={back}
        titleOnPage={form ? 'phone' : true}
        tools={
          open && !oneTap ? (
            <>
              <DraftStatus draft={draft} className="me-1" />
              <DraftActions
                draft={draft}
                title={title}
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
            ? oneTap
              ? {
                  ...edit,
                  publish: (
                    <PublishWord draft={draft} unreadable={unreadable} onReset={draft.reopen} />
                  ),
                }
              : edit
            : undefined
        }
      />
      {gate ? (
        <div className="-mt-2 lg:-mt-4">{gate}</div>
      ) : load.state === 'ready' ? (
        <div key={draft.opened} className={cn(form && '-mt-2 lg:mt-2 lg:max-w-176')}>
          {children(load.value)}
        </div>
      ) : null}
    </div>
  )
}
