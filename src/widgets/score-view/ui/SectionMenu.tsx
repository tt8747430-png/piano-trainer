import { useLocale } from '@piano/ui/lib'

import { barsOf } from '@/entities/piece'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { sectionKindName, SONG_SECTION_KINDS } from '@piano/music/arrangement'
import { ActionMenu } from '@piano/ui'
import { useEditorState, useEditorActions, useScoreEditorContext } from '@/features/edit-score'

export function SectionMenu({
  section,
  trigger,
}: {
  section: number
  trigger: ReactElement<ComponentProps<'button'>>
}) {
  const { t } = useTranslation(['editor', 'piece'])
  const locale = useLocale()
  const actions = useEditorActions()
  const { view } = useScoreEditorContext()
  const mark = useEditorState((state) => state.draft.sections[section]?.mark)
  const start = useEditorState(
    (state) => barsOf(state.draft).find((bar) => bar.section === section)?.start ?? 0,
  )
  const layer = useEditorState((state) => (state.layer === 'chords' ? 'rh' : state.layer))
  if (!mark) return trigger
  const kind = mark.unnamed ? null : mark.kind
  const kinds = new Set([...SONG_SECTION_KINDS, 'part' as const, ...(kind ? [kind] : [])])
  return (
    <ActionMenu
      label={t('editor:section.kind')}
      button={trigger}
      opensOnRelease
      actions={[
        ...[null, ...kinds].map((each) => ({
          key: each ?? 'unnamed',
          label: each === null ? t('editor:section.unnamed') : sectionKindName(each, locale),
          heading: t('editor:section.kind'),
          chosen: each === kind && !(each === null && mark.detail),
          onSelect: () => {
            if (each !== kind || (each === null && mark.detail))
              actions.dispatch({ type: 'sectionKind', section, kind: each })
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
                onSelect: () => actions.dispatch({ type: 'joinSection', section }),
              },
            ]
          : []),
      ]}
    />
  )
}
