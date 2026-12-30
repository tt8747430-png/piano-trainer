import { MusicPicker } from '@piano/ui/music'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useScaleNameAfterRoot } from '@/shared/i18n'
import { type ScaleOf, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { keyAt } from '@/entities/piece'
import { keyScale, SCALE_KINDS, type ScaleKind } from '@piano/music'
import { Dialog, Field, Picker } from '@piano/ui'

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
    <Field label={label}>
      <div className="flex gap-2">
        <MusicPicker
          picks="note"
          look="bare"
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
    </Field>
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
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
      title={t('transformScale.title')}
      submit={{
        label: t('transformScale.apply'),
        reason: same ? t('reason.twoScales') : undefined,
        onSubmit: () => {
          actions.dispatch({ type: 'transformScale', from, to })
          onClose()
        },
      }}
    >
      <ScaleRow label={t('transformScale.from')} scale={from} onChange={setFrom} />
      <ScaleRow label={t('transformScale.to')} scale={to} onChange={setTo} />
    </Dialog>
  )
}
