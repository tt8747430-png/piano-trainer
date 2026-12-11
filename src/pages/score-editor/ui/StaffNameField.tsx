import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { STAFF_NAME_MAX, useStaffNames } from '@/entities/piece'
import { useScoreEditorContext } from '../model/editor-context'
import { useStaffHeads } from '../model/use-staff-heads'
import { SheetField } from './SheetField'

export function StaffNameField({
  place,
  anchor,
  onClose,
}: {
  place: number
  anchor: HTMLElement | null
  onClose: () => void
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const names = useStaffNames(useStaffHeads())
  const shown = names[place] ?? ''
  const [text, setText] = useState(shown)
  const close = () => {
    if (text.trim() !== shown) actions.dispatch({ type: 'renameStaff', place, name: text })
    onClose()
  }
  return (
    <SheetField
      kind="staffName"
      anchor={anchor}
      label={t('printed.staffName')}
      text={text}
      onText={setText}
      at={String(place)}
      maxLength={STAFF_NAME_MAX}
      onGo={(direction) => {
        if (direction === 1) close()
      }}
      onClose={close}
    />
  )
}
