import { useTranslation } from 'react-i18next'
import { noteFromParam, noteParam, SCALE_FAMILIES, scaleKindsIn } from '@/shared/lib/music'
import { MenuPicker, NotePicker } from '@/shared/ui'
import type { ScaleView } from '../model/scale-view'

export function ScaleChoice({
  scale,
  name,
  onChange,
}: {
  scale: ScaleView
  name: string
  onChange: (change: Partial<ScaleView>) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  return (
    <h2 aria-label={name} className="flex min-w-0 flex-wrap items-stretch gap-2">
      <NotePicker
        title
        label={t('practice:scales.tonic')}
        value={noteFromParam(scale.root)}
        onChange={(root) => onChange({ root: noteParam(root) })}
      />
      <MenuPicker
        title
        label={t('practice:scales.label')}
        value={scale.kind}
        groups={SCALE_FAMILIES.map((family) => ({
          label: t(`music:scaleFamily.${family}`),
          options: scaleKindsIn(family).map((kind) => ({
            value: kind,
            label: t(`music:scaleKind.${kind}`),
          })),
        }))}
        face={(kind) => t(`music:scaleName.${kind}`)}
        onChange={(kind) => onChange({ kind })}
      />
    </h2>
  )
}
