import { FilePenLine, GraduationCap, Music, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  entryAuthor,
  entryTitles,
  pieceChords,
  pieceKey,
  useCreditNames,
  type Entry,
} from '@/entities/piece'
import { selectIsLearned, useProgress } from '@/entities/progress'
import { pieceStepId } from '@/entities/step'
import { useKeyName, useLocale } from '@/shared/i18n'
import { sentenceStart, unbroken } from '@/shared/lib'
import { printedSymbol } from '@/shared/lib/music'
import { LearnedBadge } from '@/shared/ui'
import { type Paint } from '@piano/ui'

const CHORD_SPACE = ' '

const KIND_TILE: Readonly<Record<Entry['kind'], { icon: LucideIcon; paint: Paint }>> = {
  song: { icon: Music, paint: 'yellow' },
  listing: { icon: FilePenLine, paint: 'sand' },
  study: { icon: GraduationCap, paint: 'grass' },
}

interface EntryFace {
  readonly face: {
    readonly title: string
    readonly detail: string | undefined
    readonly count: string | undefined
    readonly trailing: ReactNode
    readonly children: ReactNode
  }
  readonly composer: string | undefined
  readonly keyIs: string | undefined
  readonly kind: { readonly icon: LucideIcon; readonly paint: Paint }
}

export function useEntryFace(
  entry: Entry,
  show: { readonly key: boolean; readonly chords: boolean; readonly progress: boolean } = {
    key: true,
    chords: false,
    progress: true,
  },
): EntryFace {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const keyName = useKeyName()
  const { primary, secondary } = entryTitles(entry, locale)
  const learned = useProgress(selectIsLearned(pieceStepId(entry.id)))
  const chords = pieceChords(entry)
  const credit = useCreditNames()
  const written = entryAuthor(entry)
  const author = written === undefined ? undefined : sentenceStart(credit(written), locale)
  const key = keyName(pieceKey(entry))
  const lineOf = (...parts: readonly (string | undefined)[]) =>
    entry.kind === 'listing' ? t('noChart') : parts.filter((part) => part !== undefined).join(' · ')
  const detail = lineOf(show.key ? key : undefined, secondary ?? author)
  return {
    face: {
      title: unbroken(primary),
      detail: detail === '' ? undefined : detail,
      count: undefined,
      trailing: show.progress && learned ? <LearnedBadge label={t('common:learned.done')} /> : null,
      children:
        show.chords && chords.length > 0 ? (
          <span
            data-slot="row-chords"
            aria-hidden
            className="block truncate font-display text-sm font-medium text-muted-foreground"
          >
            {chords.map(printedSymbol).join(CHORD_SPACE)}
          </span>
        ) : null,
    },
    composer: entry.kind === 'listing' ? t('noChart') : author,
    keyIs: entry.kind === 'listing' ? undefined : key,
    kind: KIND_TILE[entry.kind],
  }
}
