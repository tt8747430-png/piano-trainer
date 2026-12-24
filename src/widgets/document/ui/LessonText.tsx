import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import type { GlossaryEntry } from '@/entities/document'
import { localText, useLocale, type LocalText } from '@/shared/i18n'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { Glossed } from './glossary-words-context'

function GlossaryWord({ entry, words }: { entry: GlossaryEntry; words: string }) {
  const { t } = useTranslation('learn')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="cursor-help rounded-tile underline decoration-honey-ink/60 decoration-dotted decoration-2 underline-offset-4 transition-colors duration-quick hover:bg-honey-wash data-popup-open:bg-honey-wash"
          />
        }
      >
        {words}
      </PopoverTrigger>
      <PopoverContent
        aria-label={entry.term}
        className="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1 p-4"
      >
        <span className="font-display text-lg font-semibold">{entry.term}</span>
        <span className="text-base/[1.45] text-pretty">{entry.meaning}</span>
        <Link
          to="/glossary"
          hash={entry.id}
          className="-mb-2 flex min-h-11 items-center gap-1 self-start text-subhead font-semibold text-link"
        >
          {t('glossary.title')}
          <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </PopoverContent>
    </Popover>
  )
}

export function LessonText({ text }: { text: LocalText }) {
  const words = localText(text, useLocale())
  const parts = use(Glossed).get(words)
  if (!parts) return words
  return parts.map((part, at) =>
    typeof part === 'string' ? (
      part
    ) : (
      <GlossaryWord key={at} entry={part.entry} words={part.words} />
    ),
  )
}
