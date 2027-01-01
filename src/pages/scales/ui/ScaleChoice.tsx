import { MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { useScaleNameAfterRoot, useScaleGroups } from '@/shared/i18n'
import { noteFromParam, noteParam } from '@piano/music'
import { Picker } from '@piano/ui'
import type { ScaleView } from '../model/scale-view'

const LONG_WORD = 9

const fitting = (name: string) =>
  name.split(/[ –-]/).some((word) => word.length >= LONG_WORD)
    ? 'max-sm:text-[min(3rem,8.4vw)]'
    : ''

export function ScaleChoice({
  scale,
  name,
  onChange,
}: {
  scale: Pick<ScaleView, 'root' | 'kind'>
  name: string
  onChange: (change: Partial<ScaleView>) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const nameScaleAfterRoot = useScaleNameAfterRoot()
  const scaleGroups = useScaleGroups()
  const size = fitting(nameScaleAfterRoot(scale.kind))
  return (
    <h2 aria-label={name} className="flex min-w-0 flex-wrap items-stretch gap-2">
      <MusicPicker
        picks="note"
        look="title"
        label={t('practice:scales.tonic')}
        naming="tonic"
        value={noteFromParam(scale.root)}
        onChange={(root) => onChange({ root: noteParam(root) })}
        className={size}
      />
      <Picker
        look="title"
        label={t('practice:scales.label')}
        value={scale.kind}
        groups={scaleGroups}
        face={nameScaleAfterRoot(scale.kind)}
        onChange={(kind) => onChange({ kind })}
        className={size}
      />
    </h2>
  )
}
