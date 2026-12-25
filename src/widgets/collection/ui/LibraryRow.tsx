import type { CSSProperties, ReactNode, Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { HeartToggle, menuOf, MoreMenu, Row, swipeOf } from '@/shared/ui'
import { type LibraryItem } from '@/features/manage-items'
import { LevelMark } from './LevelMark'
import { LibraryTile } from './LibraryTile'

const LEADING = ['favourite'] as const

interface RowArranging {
  readonly handle: ReactNode
  readonly node: Ref<HTMLLIElement>
  readonly style: CSSProperties
  readonly lifted: boolean
}

export function LibraryRow({ item, arrange }: { item: LibraryItem; arrange?: RowArranging }) {
  const { t } = useTranslation('common')
  const favourite = item.actions.find((action) => action.key === 'favourite')
  const face = {
    title: item.name,
    detail: item.detail,
    size: 'place',
    lead: <LibraryTile picture={item.picture} />,
    trailing:
      item.trailing ??
      (item.stage ? (
        <LevelMark stage={item.stage} short />
      ) : item.third ? (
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
        swipe={{ leading: swipeOf(item.actions, LEADING) }}
        controls={
          <>
            {favourite ? (
              <HeartToggle
                pressed={item.favourite}
                label={favourite.label}
                onToggle={() => favourite.onSelect()}
              />
            ) : null}
            <MoreMenu
              on="row"
              label={t('library.moreOf', { name: item.name })}
              actions={menuOf(item.actions)}
              className="pointer-coarse:hidden"
            />
          </>
        }
      />
    </li>
  )
}
