import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from './ConfirmDialog'
import { Group } from './Group'
import { Row } from './Row'

export interface DeleteConfirm {
  readonly title: string
  readonly body: string
  readonly typed?: string | undefined
}

export function DeleteGroup({
  label,
  confirm,
  onDelete,
}: {
  label: string
  confirm?: DeleteConfirm | undefined
  onDelete: () => void
}) {
  const { t } = useTranslation('common')
  const [asked, setAsked] = useState(false)
  return (
    <Group tone="destructive" className="mt-4">
      <Row
        tone="destructive"
        title={label}
        onClick={() => (confirm ? setAsked(true) : onDelete())}
      />
      {confirm ? (
        <ConfirmDialog
          open={asked}
          onOpenChange={setAsked}
          title={confirm.title}
          body={confirm.body}
          action={label}
          cancel={t('confirm.cancel')}
          typed={confirm.typed}
          onConfirm={() => {
            setAsked(false)
            onDelete()
          }}
        />
      ) : null}
    </Group>
  )
}
