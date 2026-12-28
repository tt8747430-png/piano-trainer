import { useTranslation } from 'react-i18next'
import { Choice } from '../Choice'
import { cn } from '../lib/cn'
import { PAINT } from '../paint'
import { COVER_PAINTS, COVER_PICTURES, type CoverLook } from './cover-look'
import { COVER_PICTURE_ICONS } from './cover-pictures'

export function CoverFields({
  look,
  onChange,
  colourOnly = false,
}: {
  look: CoverLook
  onChange: (look: CoverLook) => void
  colourOnly?: boolean
}) {
  const { t } = useTranslation('songs')
  const swatch = (paint: CoverLook['paint']) => cn(PAINT[paint].full, PAINT[paint].onFull)
  return (
    <div className="flex flex-col gap-4">
      {colourOnly ? null : (
        <Choice
          field
          look="swatches"
          className="max-w-82"
          label={t('playlist.picture')}
          value={look.picture}
          options={COVER_PICTURES.map((picture) => {
            const Icon = COVER_PICTURE_ICONS[picture]
            return {
              value: picture,
              label: t(`playlist.pictures.${picture}`),
              icon: <Icon aria-hidden />,
              swatch: swatch(look.paint),
            }
          })}
          onChange={(picture) => onChange({ ...look, picture })}
        />
      )}
      <Choice
        field
        look="swatches"
        label={t('playlist.paint')}
        value={look.paint}
        options={COVER_PAINTS.map((paint) => ({
          value: paint,
          label: t(`playlist.paints.${paint}`),
          swatch: swatch(paint),
        }))}
        onChange={(paint) => onChange({ ...look, paint })}
      />
    </div>
  )
}
