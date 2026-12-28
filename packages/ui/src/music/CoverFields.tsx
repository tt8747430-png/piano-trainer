import { COVER_PAINTS, COVER_PICTURES, type CoverLook, type CoverPicture } from './cover-look'
import { ColourChoice } from '../ColourChoice'
import { PAINT } from '../paint'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Library } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { COVER_PICTURE_ICONS } from './cover-pictures'

const CHOICE =
  'grid size-12 cursor-pointer place-items-center rounded-control border-2 border-transparent transition-[border-color] duration-quick ease-out hover:border-border active:border-input data-checked:border-chosen-edge [&_svg]:size-5'

export function CoverFields({
  look,
  onChange,
  parts = 'picture-and-colour',
}: {
  look: CoverLook
  onChange: (look: CoverLook) => void
  parts?: 'picture-and-colour' | 'colour' | 'cover-colour'
}) {
  const { t } = useTranslation('songs')
  const paint = PAINT[look.paint]
  const covers = parts === 'cover-colour'
  return (
    <div className="flex flex-col gap-4">
      {parts === 'picture-and-colour' ? (
        <div className="flex flex-col gap-2">
          <span aria-hidden className="text-sm text-muted-foreground">
            {t('playlist.picture')}
          </span>
          <RadioGroup
            aria-label={t('playlist.picture')}
            value={look.picture}
            onValueChange={(picture: CoverPicture) => onChange({ ...look, picture })}
            className="flex max-w-82 flex-wrap gap-2"
          >
            {COVER_PICTURES.map((picture) => {
              const Icon = COVER_PICTURE_ICONS[picture]
              return (
                <Radio.Root
                  key={picture}
                  value={picture}
                  aria-label={t(`playlist.pictures.${picture}`)}
                  title={t(`playlist.pictures.${picture}`)}
                  className={cn(CHOICE, paint.fill, paint.ink)}
                >
                  <Icon aria-hidden />
                </Radio.Root>
              )
            })}
          </RadioGroup>
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        {covers ? null : (
          <span aria-hidden className="text-sm text-muted-foreground">
            {t('playlist.paint')}
          </span>
        )}
        <ColourChoice
          label={t('playlist.paint')}
          value={look.paint}
          colours={COVER_PAINTS.map((each) => ({
            value: each,
            label: t(`playlist.paints.${each}`),
            swatch: covers ? PAINT[each].fill : cn(PAINT[each].mark, 'text-ink'),
          }))}
          {...(covers ? { size: 'large', icon: Library } : {})}
          onChange={(next) => onChange({ ...look, paint: next })}
        />
      </div>
    </div>
  )
}
