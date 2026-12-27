import { useLocale, type LocalText } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { GlossaryEntry } from '@/entities/document'
import { localText } from '@/shared/i18n'
import { unbroken } from '@/shared/lib'
import { inlineParts, type InlinePart } from '@/shared/lib/inline-markup'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'
import { Glossed } from './glossary-words-context'

function GlossaryWord({ entry, words }: { entry: GlossaryEntry; words: string }) {
  const { t } = useTranslation('learn')
  return (
    <Popover>
      <PopoverTrigger
        nativeButton={false}
        render={
          <span className="cursor-help rounded-tile underline decoration-honey-ink/60 decoration-dotted decoration-2 underline-offset-4 transition-colors duration-quick hover:bg-honey-wash data-popup-open:bg-honey-wash" />
        }
      >
        {words}
      </PopoverTrigger>
      <PopoverContent
        aria-label={entry.term}
        className="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1 p-4"
      >
        <span className="font-display text-lg font-semibold">{entry.term}</span>
        <span className="text-base/[1.45] text-pretty">{unbroken(entry.meaning)}</span>
        <Link
          to="/glossary"
          hash={entry.id}
          className="-mx-2 -mb-2 flex min-h-11 items-center gap-1 self-start rounded-control px-2 text-subhead font-semibold text-link"
        >
          {t('glossary.title')}
          <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </PopoverContent>
    </Popover>
  )
}

const LINKED = 'font-medium text-link underline underline-offset-4'

function Marked({ part, children }: { part: InlinePart; children: ReactNode }) {
  const slanted = part.italic ? <em>{children}</em> : children
  const words = part.bold ? <strong>{slanted}</strong> : slanted
  if (part.href === undefined) return words
  return part.href.startsWith('/') ? (
    <Link to={part.href} className={LINKED}>
      {words}
    </Link>
  ) : (
    <a href={part.href} target="_blank" rel="noreferrer" className={LINKED}>
      {words}
    </a>
  )
}

export function LessonText({ text }: { text: LocalText }) {
  const words = localText(text, useLocale())
  const glossed = use(Glossed).get(words)
  return inlineParts(words).map((part, at) => (
    <Marked key={at} part={part}>
      {(glossed?.[at] ?? [part.text]).map((each, n) =>
        typeof each === 'string' ? (
          unbroken(each)
        ) : (
          <GlossaryWord key={n} entry={each.entry} words={each.words} />
        ),
      )}
    </Marked>
  ))
}
