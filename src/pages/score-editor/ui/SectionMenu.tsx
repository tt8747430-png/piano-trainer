import { Merge } from 'lucide-react'
import { barsOf } from '@/entities/piece'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { sectionKindName, SONG_SECTION_KINDS } from '@/shared/lib/arrangement'
import { ActionMenu } from '@/shared/ui'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

export function SectionMenu({
  section,
  trigger,
}: {
  section: number
  trigger: ReactElement<ComponentProps<'button'>>
}) {
  const { t } = useTranslation(['editor', 'piece'])
  const locale = useLocale()
  const { actions, view } = useScoreEditorContext()
  const kind = useEditorState((state) => state.draft.sections[section]?.heading.kind)
  const start = useEditorState(
    (state) => barsOf(state.draft).find((bar) => bar.section === section)?.start ?? 0,
  )
  const layer = useEditorState((state) => (state.layer === 'chords' ? 'rh' : state.layer))
  if (!kind) return trigger
  return (
    <ActionMenu
      label={t('editor:section.kind')}
      render={trigger}
      trigger={null}
      releases
      actions={[
        ...SONG_SECTION_KINDS.map((each) => ({
          key: each,
          label: sectionKindName(each, locale),
          group: t('editor:section.kind'),
          checked: each === kind,
          onSelect: () => {
            if (each !== kind) actions.dispatch({ type: 'sectionKind', section, kind: each })
          },
        })),
        {
          key: 'words',
          label: t('editor:section.words'),
          onSelect: () => {
            actions.dispatch({ type: 'place', tick: start, layer })
            view.openField({ kind: 'section' })
          },
        },
        ...(section > 0
          ? [
              {
                key: 'join',
                label: t('editor:section.join'),
                icon: Merge,
                onSelect: () => actions.dispatch({ type: 'joinSection', section }),
              },
            ]
          : []),
      ]}
    />
  )
}
