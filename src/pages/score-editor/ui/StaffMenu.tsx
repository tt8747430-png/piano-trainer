import { staffLayer } from '@/features/score-editor'
import { ArrowDownToLine, ArrowUpToLine, EyeOff, PenLine, Plus, Trash2 } from 'lucide-react'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { isSingleStaff, staffPlace } from '@/shared/lib/notation'
import { ActionMenu, KeysIcon } from '@/shared/ui'
import { useLayerName, type Printed } from '@/widgets/score-sheet'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { EVERY_STAFF, rowsInSight } from '../model/rows-in-sight'
import { useStaffHeads } from '../model/use-staff-heads'
import { useRemoveStaff } from '../model/use-remove-staff'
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
  const inSight = rowsInSight(
    { staves: heads, leadSheet },
    { chordNames: false, hidden: EVERY_STAFF },
  )
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [renaming, setRenaming] = useState(false)
  const { dispatch } = actions
  const remove = useRemoveStaff()
  if (staves === 'piano')
    return (
      <ActionMenu
        label={t('printed.pianoStaves')}
        render={trigger}
        trigger={null}
        actions={[
          {
            key: 'add',
            label: t('printed.addStaffOverPiano'),
            icon: Plus,
            onSelect: () => dispatch({ type: 'addStaff', place: heads.length }),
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
  return (
    <>
      <ActionMenu
        ref={setAnchor}
        label={layerName(staves)}
        render={trigger}
        trigger={null}
        actions={[
          {
            key: 'rename',
            label: t('printed.renameStaff'),
            icon: PenLine,
            onSelect: () => setRenaming(true),
          },
          {
            key: 'over',
            label: t('printed.addStaffOver'),
            icon: ArrowUpToLine,
            onSelect: () => dispatch({ type: 'addStaff', place }),
          },
          {
            key: 'under',
            label: t('printed.addStaffUnder'),
            icon: ArrowDownToLine,
            onSelect: () => dispatch({ type: 'addStaff', place: place + 1 }),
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
