import { staffLayer } from '@/entities/piece'
import { ArrowDownToLine, ArrowUpToLine, EyeOff, Trash2, TextCursorInput } from 'lucide-react'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { isSingleStaff, staffPlace } from '@piano/music/notation'
import { ActionMenu, KeysIcon } from '@piano/ui'
import {
  useLayerName,
  useEditorState,
  useScoreEditorContext,
  EVERY_STAFF,
  rowsInSight,
  useStaffHeads,
  useRemoveStaff,
} from '@/features/edit-score'
import type { Printed } from '../model/printed'
import { StaffNameField } from './StaffNameField'

export function StaffMenu({
  staves,
  trigger,
}: {
  staves: Extract<Printed, { kind: 'staff' }>['staves']
  trigger: ReactElement<ComponentProps<'button'>>
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const heads = useStaffHeads()
  const layerName = useLayerName(heads)
  const leadSheet = useEditorState((state) => state.draft.leadSheet)
  const pianoAt = useEditorState((state) => state.draft.pianoAt) ?? heads.length
  const inSight = rowsInSight(
    { staves: heads, leadSheet, pianoAt },
    { chordSymbols: false, hidden: EVERY_STAFF },
  )
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [renaming, setRenaming] = useState(false)
  const { dispatch } = actions
  const remove = useRemoveStaff()
  if (staves === 'piano')
    return (
      <ActionMenu
        label={t('printed.pianoStaves')}
        button={trigger}
        actions={[
          {
            key: 'add',
            label: t('printed.addStaffOver'),
            icon: ArrowUpToLine,
            onSelect: () => dispatch({ type: 'addStaff', place: pianoAt }),
          },
          {
            key: 'under',
            label: t('printed.addStaffUnder'),
            icon: ArrowDownToLine,
            onSelect: () => dispatch({ type: 'addStaff', place: pianoAt, belowPiano: true }),
          },
          {
            key: 'hide',
            label: t('printed.hidePiano'),
            icon: EyeOff,
            hidden: !inSight.some(isSingleStaff),
            onSelect: () => remove({ piano: t('printed.pianoStaves') }),
          },
        ]}
      />
    )
  const place = staffPlace(staves)
  const side = place >= pianoAt ? { belowPiano: true as const } : {}
  return (
    <>
      <ActionMenu
        ref={setAnchor}
        button={trigger}
        label={layerName(staves)}
        actions={[
          {
            key: 'rename',
            label: t('printed.renameStaff'),
            icon: TextCursorInput,
            onSelect: () => setRenaming(true),
          },
          {
            key: 'over',
            label: t('printed.addStaffOver'),
            icon: ArrowUpToLine,
            onSelect: () => dispatch({ type: 'addStaff', place, ...side }),
          },
          {
            key: 'under',
            label: t('printed.addStaffUnder'),
            icon: ArrowDownToLine,
            onSelect: () => dispatch({ type: 'addStaff', place: place + 1, ...side }),
          },
          ...(leadSheet
            ? [
                {
                  key: 'showPiano',
                  label: t('printed.showPiano'),
                  icon: KeysIcon,
                  onSelect: () => dispatch({ type: 'piano', hidden: false }),
                },
              ]
            : []),
          {
            key: 'remove',
            label: t('printed.removeStaff'),
            icon: Trash2,
            destructive: true,
            hidden: inSight.length === 1 && inSight[0] === staves,
            onSelect: () => remove({ place, name: layerName(staffLayer(staves)) }),
          },
        ]}
      />
      {renaming ? (
        <StaffNameField place={place} anchor={anchor} onClose={() => setRenaming(false)} />
      ) : null}
    </>
  )
}
