import { ItemPicture, PAGE_TILES } from '@piano/ui/music'
import { Ban, type LucideIcon } from 'lucide-react'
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
import { Group, Picker, ROW_ACTS, Row, Choice } from '@piano/ui'
import { barWord, SettingsScreen } from '@/widgets/settings-screen'

const KINDS = {
  songs: { right: 'swipe.songs.leading', left: 'swipe.songs.trailing' },
  playlists: { right: 'swipe.playlists.leading', left: 'swipe.playlists.trailing' },
} as const satisfies Record<string, { right: BarSurface; left: BarSurface }>
type Kind = keyof typeof KINDS

type Slot = BarAction | 'none'

const slotIcon = (slot: Slot): LucideIcon => (slot === 'none' ? Ban : ROW_ACTS[slot].icon)

const withSlot = (bar: readonly BarAction[], index: 0 | 1, next: Slot): BarAction[] => {
  const slots: (BarAction | undefined)[] = [bar[0], bar[1]]
  slots[index] = next === 'none' ? undefined : next
  return slots.filter((action): action is BarAction => action !== undefined)
}

function Side({ surface, title, info }: { surface: BarSurface; title: string; info?: string }) {
  const { t } = useTranslation(['settings', 'common'])
  const settings = useSettingsStoreApi()
  const bar = useSettings((state) => barOf(state.bars, surface))
  const name = (slot: Slot) =>
    slot === 'none' ? t('bars.noAction') : t(`bars.action.${barWord(surface, slot)}`)
  const glyph = (slot: Slot, className: string) => {
    const Icon = slotIcon(slot)
    return <Icon aria-hidden className={className} />
  }
  return (
    <Group title={title} info={info}>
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
  )
}

function SwipePreview({ kind }: { kind: Kind }) {
  const { t } = useTranslation('settings')
  const actions = useSettings((state) => barOf(state.bars, KINDS[kind].right))
  return (
    <div role="img" aria-label={t('bars.preview')} className="flex h-16 overflow-x-clip">
      {actions.map((action) => {
        return (
          <span key={action} className="grid w-16 shrink-0 place-items-center">
            <ItemPicture
              picture={{
                kind: 'icon',
                icon: ROW_ACTS[action].icon,
                paint: ROW_ACTS[action].paint,
                pale: true,
              }}
              size="row"
            />
          </span>
        )
      })}
      <div className="flex w-full shrink-0 items-center gap-3 card px-4">
        <ItemPicture
          picture={{ kind: 'icon', ...PAGE_TILES[kind === 'songs' ? 'song' : 'playlist'] }}
          size="row"
        />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold large-text:text-[4.2vw]">
            {t(kind === 'songs' ? 'bars.previewSong' : 'bars.previewPlaylist')}
          </span>
          <span className="truncate text-sm text-muted-foreground large-text:text-[3.4vw]">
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
