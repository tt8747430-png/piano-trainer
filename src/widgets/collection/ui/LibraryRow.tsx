import { ItemPicture } from '@piano/ui/music'
import type { CSSProperties, ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Square } from 'lucide-react'
import { cn } from '@piano/ui/lib'
import {
  Row,
  ROW_ACTS,
  swipeOf,
  ActionMenu,
  FavouriteButton,
  PlayButton,
  type RowAction,
} from '@piano/ui'
import { type LibraryItem } from '@/features/manage-items'

const LEADING = ['favourite'] as const
const TRAILING = [ROW_ACTS.play.key] as const

interface RowArranging {
  readonly handle: ReactNode
  readonly node: Ref<HTMLLIElement>
  readonly style: CSSProperties
  readonly lifted: boolean
}

export function LibraryRow({ item, arrange }: { item: LibraryItem; arrange?: RowArranging }) {
  const { t } = useTranslation('common')
  const favourite = item.actions.find((action) => action.key === 'favourite')
  const { sample } = item
  const listen: readonly RowAction[] = sample
    ? [
        {
          ...ROW_ACTS.play,
          ...(sample.playing ? { icon: Square } : {}),
          label: t(sample.playing ? 'stop' : 'library.listen'),
          onSelect: sample.toggle,
        },
      ]
    : []
  const face = {
    title: item.name,
    detail: [item.stage && t(`stage.${item.stage}`), item.detail].filter(Boolean).join(' · '),
    size: 'place',
    lead: <ItemPicture picture={item.picture} size="row" />,
    trailing:
      item.trailing ??
      (item.third && !item.stage && !sample?.playing ? (
        <span className="shrink-0 text-sm whitespace-nowrap text-muted-foreground small-phone:hidden">
          {item.third}
        </span>
      ) : undefined),
  } as const
  if (arrange) {
    const { node, style, lifted, handle } = arrange
    return (
      <li ref={node} style={style} className={cn('min-w-0 bg-card', lifted && 'opacity-0')}>
        <Row as="static" {...face} controls={handle} />
      </li>
    )
  }
  return (
    <li className="min-w-0">
      <Row
        as="link"
        {...face}
        opens={false}
        render={item.link}
        swipe={{
          leading: swipeOf(item.actions, LEADING),
          trailing: swipeOf(listen, TRAILING),
        }}
        controls={
          <>
            {sample ? (
              <span className={cn(!sample.playing && 'sr-only focus-within:not-sr-only')}>
                <PlayButton
                  label={t('library.listenTo', { name: item.name })}
                  playing={sample.playing}
                  onPlay={sample.toggle}
                />
              </span>
            ) : null}
            {favourite ? (
              <FavouriteButton on={item.favourite} onToggle={() => favourite.onSelect()} />
            ) : null}
            <ActionMenu
              label={t('library.moreOf', { name: item.name })}
              actions={item.actions}
              className="pointer-coarse:hidden"
            />
          </>
        }
      />
    </li>
  )
}
