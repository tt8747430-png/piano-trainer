import { LetterText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectPaletteNames, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPaletteNames } from '@/features/set-preference'
import { cn } from '@/shared/lib'

export function NamesKey({ className }: { className?: string }) {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const names = useSettings(selectPaletteNames)
  return (
    <button
      type="button"
      aria-label={t('palette.names')}
      title={t(names ? 'palette.hideNames' : 'palette.showNames')}
      aria-pressed={names}
      onClick={() => setPaletteNames(settings, !names)}
      className={cn(
        'grid size-11 shrink-0 cursor-pointer place-items-center rounded-pill text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3 aria-pressed:bg-chosen aria-pressed:text-bar-on motion-reduce:transition-none',
        className,
      )}
    >
      <LetterText aria-hidden className="size-5" strokeWidth={1.75} />
    </button>
  )
}
