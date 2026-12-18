import { Link, useNavigate } from '@tanstack/react-router'
import { BookmarkPlus, PencilLine, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePracticeLibraryStoreApi, type OwnProgression } from '@/entities/practice-library'
import { progressionStyleName, type LibraryProgression } from '@/entities/progression-library'
import {
  deleteProgression,
  PracticeFavouriteButton,
  restoreProgression,
} from '@/features/manage-items'
import { localText, useLocale } from '@/shared/i18n'
import { pathTo, useForgetScreens } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { BackButton, MoreMenu, RoundButton, RoundLink, sayUndo, ScreenHeader } from '@/shared/ui'
import { PianoButton, SettingsGear } from '@/widgets/collection'
import {
  KeepProgressionSheet,
  ProgressionExplorer,
  type ProgressionsView,
} from '@/widgets/explorer'
import { ProgressionSettings } from './ProgressionSettings'

type ShownProgression =
  | { readonly kind: 'library'; readonly progression: LibraryProgression }
  | { readonly kind: 'own'; readonly progression: OwnProgression }
  | { readonly kind: 'line'; readonly title: string; readonly named?: LibraryProgression }

type Open = 'none' | 'keep'

export function ProgressionScreen({
  shown,
  view,
  onChange,
}: {
  shown: ShownProgression
  view: ProgressionsView
  onChange: (view: ProgressionsView) => void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const { account } = useAccount()
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const remove = (progression: OwnProgression) => {
    forget(pathTo('/practice/progressions/$progressionId', { progressionId: progression.id }))
    void navigate({
      to: '/practice/progressions',
      search: { place: 'personal' },
      replace: true,
    }).then(() => {
      const deleted = deleteProgression(store, progression.id)
      if (!deleted) return
      sayUndo(t('progressions.personal.deleted', { name: progression.name }), () =>
        restoreProgression(store, deleted),
      )
    })
  }
  const store = usePracticeLibraryStoreApi()
  const [open, setOpen] = useState<Open>('none')
  const library =
    shown.kind === 'library' ? shown.progression : shown.kind === 'line' ? shown.named : undefined
  const own = shown.kind === 'own' ? shown.progression : undefined
  const title = library
    ? localText(library.name, locale)
    : own
      ? own.name
      : shown.kind === 'line'
        ? shown.title
        : ''
  const about = library
    ? `${localText(library.character, locale)} · ${progressionStyleName(library.style, locale)}`
    : undefined
  const listed = library ?? own
  const tools = (
    <>
      {listed ? null : (
        <RoundButton
          label={t('progressions.personal.keep')}
          icon={BookmarkPlus}
          onClick={() => setOpen('keep')}
        />
      )}
      {library && editsContent(account) ? (
        <RoundLink
          label={t('progressions.edit.open')}
          icon={PencilLine}
          render={
            <Link
              to="/practice/progressions/$progressionId/edit"
              params={{ progressionId: library.id }}
            />
          }
        />
      ) : null}
    </>
  )
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('progressions.title')}
        back={<BackButton />}
        tools={tools}
        {...(own
          ? {
              edit: {
                editing: false,
                label: t('progressions.personal.edit'),
                onEdit: () => setOpen('keep'),
                onDone: () => setOpen('none'),
              },
            }
          : {})}
        settings={
          <>
            <SettingsGear title={t('progressions.settings')}>
              <ProgressionSettings />
            </SettingsGear>
            <PianoButton />
          </>
        }
        more={
          own ? (
            <MoreMenu
              label={t('progressions.personal.more')}
              actions={[
                {
                  key: 'delete',
                  label: t('progressions.personal.delete'),
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => remove(own),
                },
              ]}
            />
          ) : null
        }
      />
      <ProgressionExplorer
        view={view}
        onChange={onChange}
        typed={shown.kind !== 'library'}
        name={title}
        favourite={
          listed ? <PracticeFavouriteButton kind="progressions" id={listed.id} /> : undefined
        }
        about={about}
      />
      {open === 'keep' ? (
        <KeepProgressionSheet
          open
          onOpenChange={(next) => setOpen(next ? 'keep' : 'none')}
          start={{
            name: own?.name ?? '',
            line: view.p,
            key: view.key,
            ...(view.mode ? { mode: view.mode } : {}),
          }}
          {...(own ? { editing: own.id } : {})}
          onKept={(progressionId, key) =>
            void navigate({
              to: '/practice/progressions/$progressionId',
              params: { progressionId },
              search: { key },
              replace: own !== undefined,
            })
          }
        />
      ) : null}
    </div>
  )
}
