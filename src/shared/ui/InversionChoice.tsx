import { useTranslation } from 'react-i18next'
import { lastInversion } from '@/shared/lib/music'
import { INVERSION_NAMES } from './inversion-names'
import { InversionGlyph } from './InversionGlyph'
import { Segmented } from './Segmented'

export function InversionChoice({
  notes,
  value,
  label,
  disabled = false,
  greyed,
  onChange,
}: {
  notes: number
  value: number | null
  label?: string
  disabled?: boolean
  greyed?: (inversion: number) => string | undefined
  onChange: (inversion: number) => void
}) {
  const { t } = useTranslation('music')
  return (
    <Segmented
      label={label ?? t('inversion.label')}
      disabled={disabled}
      value={value}
      options={INVERSION_NAMES.slice(0, lastInversion(notes) + 1).map((name, inversion) => ({
        value: inversion,
        label: t(`inversion.${name}`),
        icon: <InversionGlyph notes={notes} inversion={inversion} />,
        reason: greyed?.(inversion),
      }))}
      onChange={onChange}
    />
  )
}
