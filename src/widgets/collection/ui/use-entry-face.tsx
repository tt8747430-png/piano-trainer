import { useKeyName, useLocale, unbroken } from '@piano/ui/lib'
import { Check, FilePenLine, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { entryAuthor, entryTitles, pieceKey, useCreditNames, type Entry } from '@/entities/piece'
import { selectIsLearned, useProgress } from '@/entities/progress'
import { pieceStepId } from '@/entities/step'
import { sentenceStart } from '@/shared/lib'
import { type Paint, Badge } from '@piano/ui'
import { PAGE_TILES } from '@piano/ui/music'

const KIND_TILE: Readonly<Record<Entry['kind'], { icon: LucideIcon; paint: Paint }>> = {
  song: PAGE_TILES.song,
  listing: { icon: FilePenLine, paint: 'sand' },
  study: PAGE_TILES.exercises,
}

interface EntryFace {
  readonly face: {
    readonly title: string
    readonly detail: string | undefined
    readonly trailing: ReactNode
  }
  readonly composer: string | undefined
  readonly keyIs: string | undefined
  readonly kind: { readonly icon: LucideIcon; readonly paint: Paint }
}

export function useEntryFace(
  entry: Entry,
  {
    key: keyed = true,
    progress = true,
  }: { readonly key?: boolean; readonly progress?: boolean } = {},
): EntryFace {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const keyName = useKeyName()
  const { primary, secondary } = entryTitles(entry, locale)
  const learned = useProgress(selectIsLearned(pieceStepId(entry.id)))
  const credit = useCreditNames()
  const written = entryAuthor(entry)
  const author = written === undefined ? undefined : sentenceStart(credit(written), locale)
  const key = keyName(pieceKey(entry))
  const lineOf = (...parts: readonly (string | undefined)[]) =>
    entry.kind === 'listing' ? t('noChart') : parts.filter((part) => part !== undefined).join(' · ')
  const detail = lineOf(keyed ? key : undefined, secondary ?? author)
  return {
    face: {
      title: unbroken(primary),
      detail: detail === '' ? undefined : detail,
      trailing:
        progress && learned ? (
          <Badge tone="green" icon={Check}>
            {t('common:learned.done')}
          </Badge>
        ) : null,
    },
    composer: entry.kind === 'listing' ? t('noChart') : author,
    keyIs: entry.kind === 'listing' ? undefined : key,
    kind: KIND_TILE[entry.kind],
  }
}
