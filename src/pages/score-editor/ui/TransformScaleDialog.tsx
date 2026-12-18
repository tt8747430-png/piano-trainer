import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useScaleNameAfterRoot } from '@/shared/i18n'
import { type ScaleOf } from '@/features/edit-score'
import { keyAt } from '@/entities/piece'
import { keyScale, SCALE_KINDS, type ScaleKind } from '@/shared/lib/music'
import { Labelled, Picker, NotePicker } from '@/shared/ui'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/primitives/alert-dialog'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

const KINDS = SCALE_KINDS.filter((kind) => kind !== 'chromatic')

const otherMode = (kind: ScaleKind): ScaleKind =>
  kind === 'major' ? 'natural' : kind === 'natural' ? 'major' : 'major'

function ScaleRow({
  label,
  scale,
  onChange,
}: {
  label: string
  scale: ScaleOf
  onChange: (scale: ScaleOf) => void
}) {
  const { t } = useTranslation(['editor', 'music'])
  const nameScaleAfterRoot = useScaleNameAfterRoot()
  return (
    <Labelled label={label}>
      <div className="flex gap-2">
        <NotePicker
          bare
          label={t('editor:transformScale.root', { scale: label })}
          value={scale.root}
          onChange={(root) => onChange({ ...scale, root })}
        />
        <Picker<ScaleKind>
          look="bare"
          label={t('editor:transformScale.kind', { scale: label })}
          value={scale.kind}
          onChange={(kind) => onChange({ ...scale, kind })}
          options={KINDS.map((kind) => ({ value: kind, label: nameScaleAfterRoot(kind) }))}
          className="min-w-0 flex-1"
        />
      </div>
    </Labelled>
  )
}

export function TransformScaleDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const key = useEditorState((state) => keyAt(state.draft, state.caret))
  const [from, setFrom] = useState<ScaleOf>(() => ({ root: key.tonic, kind: keyScale(key) }))
  const [to, setTo] = useState<ScaleOf>(() => ({ root: key.tonic, kind: otherMode(keyScale(key)) }))
  const same =
    from.kind === to.kind &&
    from.root.letter === to.root.letter &&
    from.root.accidental === to.root.accidental
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('transformScale.title')}</AlertDialogTitle>
        </AlertDialogHeader>
        <div className="flex flex-col gap-4">
          <ScaleRow label={t('transformScale.from')} scale={from} onChange={setFrom} />
          <ScaleRow label={t('transformScale.to')} scale={to} onChange={setTo} />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('transformScale.cancel')}</AlertDialogCancel>
          <Button
            disabled={same}
            onClick={() => {
              actions.dispatch({ type: 'transformScale', from, to })
              onClose()
            }}
          >
            {t('transformScale.apply')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
