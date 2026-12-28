import {
  COVER_PAINTS,
  COVER_PICTURES,
  type CoverLook,
  type CoverPaint,
  type CoverPicture,
} from './cover-look'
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
        <RadioGroup
          aria-label={t('playlist.paint')}
          value={look.paint}
          onValueChange={(next: CoverPaint) => onChange({ ...look, paint: next })}
          className={cn('flex flex-wrap', covers ? 'gap-3' : 'gap-2')}
        >
          {COVER_PAINTS.map((each) => (
            <Radio.Root
              key={each}
              value={each}
              aria-label={t(`playlist.paints.${each}`)}
              title={t(`playlist.paints.${each}`)}
              className={cn(
                CHOICE,
                covers
                  ? cn('size-13 rounded-card text-foreground [&_svg]:size-5', PAINT[each].fill)
                  : PAINT[each].mark,
              )}
            >
              {covers ? <Library aria-hidden /> : null}
            </Radio.Root>
          ))}
        </RadioGroup>
      </div>
    </div>
  )
}
