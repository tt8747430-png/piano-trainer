import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { cn, useLocale, type LocalText } from '@piano/ui/lib'
import type { BlockStyle } from '@/shared/lib/style'
import { StyledBlock } from './LessonBlock'
import { LessonText } from './LessonText'

export function SectionHeading({ text, style }: { text: LocalText; style?: BlockStyle }) {
  const locale = useLocale()
  const heading = (
    <h2 className="font-sans text-2xl/[normal] font-bold tracking-title text-balance">
      {localText(text, locale)}
    </h2>
  )
  return style ? <StyledBlock style={style}>{heading}</StyledBlock> : heading
}

export function Takeaway({ text, style }: { text: LocalText; style?: BlockStyle }) {
  const { t } = useTranslation('learn')
  const words = (
    <div className="flex flex-col gap-0.5">
      <span
        aria-hidden
        className={cn(
          'text-xs font-bold tracking-caps uppercase',
          style ? 'opacity-80' : 'text-honey-ink',
        )}
      >
        {t('takeaway')}
      </span>
      <p className="text-base font-semibold text-pretty">
        <LessonText text={text} />
      </p>
    </div>
  )
  return (
    <aside
      aria-label={t('takeaway')}
      className={
        style
          ? undefined
          : 'max-w-[65ch] self-start rounded-control bg-honey-wash px-4 py-3 text-foreground'
      }
    >
      {style ? <StyledBlock style={style}>{words}</StyledBlock> : words}
    </aside>
  )
}
