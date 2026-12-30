import { useKeyName, useLocale, unbroken } from '@piano/ui/lib'
import { Check, FilePenLine, GraduationCap, type LucideIcon } from 'lucide-react'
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
import { sentenceStart } from '@/shared/lib'
import { printedSymbol } from '@piano/music'
import { type Paint, Badge } from '@piano/ui'
import { PAGE_TILES } from '@piano/ui/music'

const CHORD_SPACE = ' '

const KIND_TILE: Readonly<Record<Entry['kind'], { icon: LucideIcon; paint: Paint }>> = {
  song: PAGE_TILES.song,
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
      trailing:
        show.progress && learned ? (
          <Badge tone="green" icon={Check}>
            {t('common:learned.done')}
          </Badge>
        ) : null,
      children:
        show.chords && chords.length > 0 ? (
          <span
            data-slot="row-chords"
            aria-hidden
            className="block truncate text-sm font-medium text-muted-foreground"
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
