import { useTranslation } from 'react-i18next'
import { localText } from '@/shared/i18n'
import { cn, useLocale, type LocalText, unbroken } from '@piano/ui/lib'
import type { BlockStyle } from '@/shared/lib/style'
import { StyledBlock } from './LessonBlock'
import { LessonText } from './LessonText'

export function SectionHeading({ text, style }: { text: LocalText; style?: BlockStyle }) {
  const locale = useLocale()
  const heading = (
    <h2 className="text-2xl large-text:text-[min(var(--text-2xl),10vw)]/tight font-semibold tracking-title text-balance">
      {unbroken(localText(text, locale))}
    </h2>
  )
  return <StyledBlock style={style}>{heading}</StyledBlock>
}

export function Takeaway({ text, style }: { text: LocalText; style?: BlockStyle }) {
  const { t } = useTranslation('learn')
  const words = (
    <div className="flex flex-col gap-1">
      <span aria-hidden className={cn('text-xs font-semibold', style ? 'opacity-80' : 'text-link')}>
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
          : 'max-w-reading self-start rounded-control bg-tint-sky px-4 py-3 text-foreground'
      }
    >
      <StyledBlock style={style}>{words}</StyledBlock>
    </aside>
  )
}
