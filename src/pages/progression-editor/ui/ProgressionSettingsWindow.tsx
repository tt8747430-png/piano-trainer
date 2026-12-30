import { useLocale } from '@piano/ui/lib'
import { chordRole, numeralsLine, numeralText } from '@piano/music'
import { ChordFunctionTiles, ItemPicture } from '@piano/ui/music'
import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  progressionNumerals,
  progressionLine,
  progressionMode,
  shipsWithApp,
  type CatalogProgression,
} from '@/entities/progression-library'
import { useContentRemoval, type ContentDraft } from '@/features/edit-score'
import { localText } from '@/shared/i18n'
import {
  type AppPath,
  pathTo,
  type SettingsWindowState,
  shareLink,
  useForgetScreens,
} from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { Group, Row, say, StatusMessage, Dialog } from '@piano/ui'
import { DraftPublishScreen, PublishRow } from '@/widgets/document'

const PLAYED_PROGRESSION: AppPath = '/play/progression'

const progressionPath = (progression: CatalogProgression): string =>
  pathTo('/practice/progressions/$progressionId', { progressionId: progression.id })

export function ProgressionSettingsWindow({
  progression,
  draft,
  open,
  onOpenChange,
  page,
  onPage,
}: {
  progression: CatalogProgression
  draft: ContentDraft<CatalogProgression>
} & SettingsWindowState) {
  const { t } = useTranslation(['common', 'editor'])
  return (
    <Dialog
      size="tall"
      open={open}
      onOpenChange={onOpenChange}
      title={t(page === 'publish' ? 'editor:publishPage.title' : 'nav.settings')}
      back={
        page === 'publish'
          ? { label: t('nav.settings'), onClick: () => onPage('settings') }
          : undefined
      }
    >
      {page === 'publish' ? (
        <ProgressionPublish progression={progression} draft={draft} />
      ) : (
        <ProgressionEditorSettings
          progression={progression}
          draft={draft}
          onPublish={() => onPage('publish')}
        />
      )}
    </Dialog>
  )
}

function ProgressionEditorSettings({
  progression,
  draft,
  onPublish,
}: {
  progression: CatalogProgression
  draft: ContentDraft<CatalogProgression>
  onPublish: () => void
}) {
  const { t } = useTranslation(['practice', 'learn', 'editor', 'common'])
  const locale = useLocale()
  const { account, ready } = useAccount()
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const written = draft.load.state === 'ready' ? draft.load.value : progression
  const title = localText(written.name, locale) || written.id
  const share = async () => {
    const shared = await shareLink({ title, path: progressionPath(written) })
    if (shared === 'copied') say(t('editor:publishPage.shared'))
    if (shared === 'failed') say(t('common:shareFailed'))
  }
  const remove = useContentRemoval({
    kind: 'progression',
    id: progression.id,
    title,
    enabled: editsContent(account) && !shipsWithApp(progression.id),
    onDeleted: () => {
      forget(progressionPath(progression), PLAYED_PROGRESSION)
      void navigate({ to: '/practice/progressions', replace: true })
    },
  })
  return (
    <div className="flex flex-col gap-6">
      <Row
        as="static"
        size="head"
        lead={
          <ItemPicture
            size="card"
            picture={{
              kind: 'functions',
              chords: progressionNumerals(written, progressionMode(written, false)),
              minor: progressionMode(written, false),
            }}
          />
        }
        title={title}
        detail={progressionLine(written, progressionMode(written, false))}
      />
      {editsContent(account) ? (
        <>
          <Group title={t('learn:settings.share')}>
            <PublishRow kind="progression" id={progression.id} draft={draft} onOpen={onPublish} />
            <Row
              tone="link"
              title={t('editor:publishPage.shareLink')}
              onClick={() => void share()}
            />
          </Group>
          {shipsWithApp(progression.id) ? null : (
            <Group className="mt-4">
              <Row
                tone="destructive"
                title={t('editor:remove.delete')}
                onClick={() => void remove()}
              />
            </Group>
          )}
        </>
      ) : !ready ? (
        <StatusMessage kind="loading" />
      ) : (
        <StatusMessage
          kind="locked"
          title={t('practice:progressions.edit.editorsOnly')}
          description={t('practice:progressions.edit.editorsWhy')}
        />
      )}
    </div>
  )
}

function ProgressionPublish({
  progression,
  draft,
}: {
  progression: CatalogProgression
  draft: ContentDraft<CatalogProgression>
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const written = draft.load.state === 'ready' ? draft.load.value : progression
  const title = localText(written.name, locale) || written.id
  const path = progressionPath(written)
  const minor = progressionMode(written, false)
  const numerals = progressionNumerals(written, minor)
  return (
    <DraftPublishScreen
      kind="progression"
      id={progression.id}
      draft={draft}
      title={title}
      path={path}
      view={
        <Link to="/practice/progressions/$progressionId" params={{ progressionId: written.id }} />
      }
      unreadable={t('progressions.edit.unreadable')}
      removable={!shipsWithApp(progression.id)}
      preview={
        <div className="card flex min-h-16 items-center gap-3 p-2">
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-lg font-semibold text-balance">{title}</span>
            <ChordFunctionTiles
              label={numeralsLine(numerals)}
              chords={numerals.map((numeral) => ({
                numeral: numeralText(numeral),
                role: chordRole(numeral, minor),
              }))}
            />
          </span>
        </div>
      }
    />
  )
}
