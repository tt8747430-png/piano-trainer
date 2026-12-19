import { Ban, Folder, Music, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BAR_CATALOG,
  barOf,
  useSettings,
  useSettingsStoreApi,
  type BarAction,
  type BarSurface,
} from '@/entities/settings'
import { setBar } from '@/features/preferences'
import { cn } from '@/shared/lib'
import { Group, Picker, PAINT, Row, Choice } from '@/shared/ui'
import { BAR_ICONS, BAR_PAINTS, SettingsScreen } from '@/widgets/settings-screen'

const KINDS = {
  songs: { right: 'swipe.songs.leading', left: 'swipe.songs.trailing' },
  playlists: { right: 'swipe.playlists.leading', left: 'swipe.playlists.trailing' },
} as const satisfies Record<string, { right: BarSurface; left: BarSurface }>
type Kind = keyof typeof KINDS

type Slot = BarAction | 'none'

const SLOT_ICONS: Readonly<Record<Slot, LucideIcon>> = { ...BAR_ICONS, none: Ban }

const withSlot = (bar: readonly BarAction[], index: 0 | 1, next: Slot): BarAction[] => {
  const slots: (BarAction | undefined)[] = [bar[0], bar[1]]
  slots[index] = next === 'none' ? undefined : next
  return slots.filter((action): action is BarAction => action !== undefined)
}

function Side({ surface, title, info }: { surface: BarSurface; title: string; info?: string }) {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const bar = useSettings((state) => barOf(state.bars, surface))
  const name = (slot: Slot) => (slot === 'none' ? t('bars.noAction') : t(`bars.action.${slot}`))
  const glyph = (slot: Slot, className: string) => {
    const Icon = SLOT_ICONS[slot]
    return <Icon aria-hidden className={className} />
  }
  return (
    <Group surface="bare" title={title} info={info}>
      <Group label={title}>
        {([0, 1] as const).map((index) => {
          const value: Slot = bar[index] ?? 'none'
          const other = bar[index === 0 ? 1 : 0]
          const label = t(index === 0 ? 'bars.first' : 'bars.second')
          return (
            <Picker<Slot>
              key={index}
              label={t('common:labelled', { label: title, value: label })}
              value={value}
              options={[
                { value: 'none' as const, label: name('none'), icon: glyph('none', 'size-5') },
                ...BAR_CATALOG[surface]
                  .filter((action) => action !== other)
                  .map((action) => ({
                    value: action,
                    label: name(action),
                    icon: glyph(action, 'size-5'),
                  })),
              ]}
              onChange={(next) => setBar(settings, surface, withSlot(bar, index, next))}
              trigger={
                <Row
                  as="select"
                  title={label}
                  value={name(value)}
                  mark={glyph(value, 'size-4.5 shrink-0')}
                  setting={`bars.${surface}`}
                />
              }
            />
          )
        })}
      </Group>
    </Group>
  )
}

function SwipePreview({ kind }: { kind: Kind }) {
  const { t } = useTranslation('settings')
  const first = useSettings((state) => barOf(state.bars, KINDS[kind].right))[0]
  const Icon = first ? BAR_ICONS[first] : null
  const Tile = kind === 'songs' ? Music : Folder
  const tile = PAINT[kind === 'songs' ? 'sky' : 'yellow']
  return (
    <div
      role="img"
      aria-label={t('bars.preview')}
      className={cn(
        'relative h-16 overflow-hidden rounded-control line-out',
        first ? PAINT[BAR_PAINTS[first]].tile : 'bg-muted',
      )}
    >
      {first && Icon ? (
        <span className="absolute inset-y-0 start-0 flex w-24 flex-col items-center justify-center gap-1 px-1 text-center text-footnote font-bold text-white">
          <Icon aria-hidden className="size-5" />
          {t(`bars.action.${first}`)}
        </span>
      ) : null}
      <div className="absolute inset-y-0 start-24 -end-24 flex items-center gap-3 bg-card px-4 shadow-[-1px_0_0_var(--color-border)]">
        <span
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-control',
            tile.fill,
            tile.ink,
          )}
        >
          <Tile aria-hidden className="size-5" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold">
            {t(kind === 'songs' ? 'bars.previewSong' : 'bars.previewPlaylist')}
          </span>
          <span className="truncate text-footnote text-muted-foreground">
            {t(kind === 'songs' ? 'bars.previewComposer' : 'bars.previewHolds')}
          </span>
        </span>
      </div>
    </div>
  )
}

export function SwipeActionsPage() {
  const { t } = useTranslation('settings')
  const [kind, setKind] = useState<Kind>('songs')
  return (
    <SettingsScreen title={t('pages.swipeActions')}>
      <Choice
        label={t('pages.swipeActions')}
        value={kind}
        options={[
          { value: 'songs', label: t('bars.songRows') },
          { value: 'playlists', label: t('bars.playlistRows') },
        ]}
        onChange={setKind}
      />
      <SwipePreview kind={kind} />
      <Side key={`${kind}-right`} surface={KINDS[kind].right} title={t('bars.swipeRight')} />
      <Side
        key={`${kind}-left`}
        surface={KINDS[kind].left}
        title={t('bars.swipeLeft')}
        info={t('bars.swipeInfo')}
      />
    </SettingsScreen>
  )
}
