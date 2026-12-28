import { useTonicName } from '@piano/ui/lib'
import { NotePicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { useScaleKindName, useScaleNameAfterRoot } from '@/shared/i18n'
import { noteFromParam, noteParam, SCALE_FAMILIES, scaleKindsIn } from '@piano/music'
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
  const nameScale = useScaleKindName()
  const nameTonic = useTonicName()
  const size = fitting(nameScaleAfterRoot(scale.kind))
  return (
    <h2 aria-label={name} className="flex min-w-0 flex-wrap items-stretch gap-2">
      <NotePicker
        look="title"
        label={t('practice:scales.tonic')}
        name={nameTonic}
        value={noteFromParam(scale.root)}
        onChange={(root) => onChange({ root: noteParam(root) })}
        className={size}
      />
      <Picker
        look="title"
        label={t('practice:scales.label')}
        value={scale.kind}
        groups={SCALE_FAMILIES.map((family) => ({
          label: t(`music:scaleFamily.${family}`),
          options: scaleKindsIn(family).map((kind) => ({
            value: kind,
            label: nameScale(kind),
          })),
        }))}
        face={(kind) => nameScaleAfterRoot(kind)}
        onChange={(kind) => onChange({ kind })}
        className={size}
      />
    </h2>
  )
}
