import { KeyboardSettings } from '@/features/playback'
import { sayUndo, BackButton, ScreenHeader, ActionMenu, Button, Sheet, MarkButton } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate } from '@tanstack/react-router'
import { BookmarkPlus, PencilLine, Trash2, Settings } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  progressionStyleName,
  useProgressionEditing,
  type Progression,
  type ProgressionEditing,
} from '@/entities/progression-library'
import { usePracticeFavourites } from '@/features/manage-items'
import { localText } from '@/shared/i18n'
import { pathTo, useForgetScreens } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import {
  SaveProgressionSheet,
  ProgressionExplorer,
  type ProgressionsView,
} from '@/widgets/explorer'
import { ProgressionDisplaySettings } from './ProgressionDisplaySettings'

type ShownProgression =
  | { readonly kind: 'progression'; readonly progression: Progression }
  | { readonly kind: 'line'; readonly title: string; readonly named?: Progression }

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
  const favourites = usePracticeFavourites('progressions')
  const navigate = useNavigate()
  const forget = useForgetScreens()
  const [open, setOpen] = useState<Open>('none')
  const listed = shown.kind === 'progression' ? shown.progression : shown.named
  const editing = useProgressionEditing(listed?.id ?? '')
  const title = listed ? localText(listed.name, locale) : shown.kind === 'line' ? shown.title : ''
  const about = listed?.character
    ? `${localText(listed.character, locale)} · ${progressionStyleName(listed.style, locale)}`
    : undefined
  const remove = ({ id, style }: Progression, removing: ProgressionEditing) => {
    forget(pathTo('/practice/progressions/$progressionId', { progressionId: id }))
    void navigate({
      to: '/practice/progressions',
      search: { place: style },
      replace: true,
    }).then(() => {
      sayUndo(t('progressions.personal.deleted', { name: title }), removing.remove(id))
    })
  }
  const tools = (
    <>
      {listed ? null : (
        <Button
          label={t('progressions.personal.keep')}
          icon={BookmarkPlus}
          onClick={() => setOpen('keep')}
        />
      )}
      {listed && !editing && editsContent(account) ? (
        <Button
          label={t('progressions.edit.open')}
          render={
            <Link
              to="/practice/progressions/$progressionId/edit"
              params={{ progressionId: listed.id }}
            />
          }
          icon={PencilLine}
        />
      ) : null}
    </>
  )
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('progressions.title')}
        titleStyle="on-page-phone"
        back={<BackButton />}
        tools={tools}
        settings={
          <>
            <Sheet
              laptop="side"
              title={t('progressions.settings')}
              button={<Button icon={Settings} label={t('progressions.settings')} />}
            >
              <ProgressionDisplaySettings />
            </Sheet>
            <KeyboardSettings />
          </>
        }
        more={
          listed && editing ? (
            <ActionMenu
              label={t('progressions.personal.more')}
              actions={[
                {
                  key: 'edit',
                  label: t('progressions.personal.edit'),
                  icon: PencilLine,
                  onSelect: () => setOpen('keep'),
                },
                {
                  key: 'delete',
                  label: t('progressions.personal.delete'),
                  icon: Trash2,
                  destructive: true,
                  onSelect: () => remove(listed, editing),
                },
              ]}
            />
          ) : null
        }
      />
      <ProgressionExplorer
        view={view}
        onChange={onChange}
        typed={shown.kind === 'line' || editing !== undefined}
        name={title}
        favourite={
          listed ? (
            <MarkButton
              mark="favourite"
              onToggle={() => favourites.toggle(listed.id)}
              on={favourites.list.includes(listed.id)}
            />
          ) : undefined
        }
        about={about}
      />
      {open === 'keep' ? (
        <SaveProgressionSheet
          open
          onOpenChange={(next) => setOpen(next ? 'keep' : 'none')}
          start={{
            name: editing ? title : '',
            line: view.p,
            key: view.key,
            ...(view.mode ? { mode: view.mode } : {}),
          }}
          {...(listed && editing ? { editing: listed.id } : {})}
          onKept={(progressionId, key) =>
            void navigate({
              to: '/practice/progressions/$progressionId',
              params: { progressionId },
              search: { key },
              replace: editing !== undefined,
            })
          }
        />
      ) : null}
    </div>
  )
}
