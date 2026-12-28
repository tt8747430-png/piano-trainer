import { Group, Row, Button } from '@piano/ui'
import { SoloIcon } from '@piano/ui/music'
import type { ReactNode } from 'react'
import { Eye, EyeOff, Piano } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFold } from '@/features/preferences'
import {
  isSolo,
  trackOf,
  withSolo,
  withTrack,
  type PlayerStaves,
  type TrackId,
  type ScoreTrack,
} from '@/features/playback'
import { cn } from '@piano/ui/lib'
import { PartGlyph } from './PartControls'

export function PartsFold({
  tracks,
  staves,
  onStaves,
  head,
}: {
  tracks: readonly ScoreTrack[]
  staves: PlayerStaves
  onStaves: (next: PlayerStaves) => void
  head?: ReactNode
}) {
  const { t } = useTranslation('player')
  const fold = useFold('player.view.parts')
  const parts = tracks.filter((track) => track.drawn)
  const shown = (id: TrackId) => trackOf(staves, id).show
  const inSight = parts.filter((part) => shown(part.id)).length
  const showOnly = (keep: (id: TrackId) => boolean) =>
    onStaves(
      parts.reduce((next, part) => withTrack(next, part.id, { show: keep(part.id) }), staves),
    )
  const ids = parts.map((part) => part.id)
  const soloed = (id: TrackId) => parts.length > 1 && isSolo(staves, [id], ids, 'show')
  const first = parts[0]?.id
  return (
    <Group
      surface="bare"
      title={
        <span className="flex items-center gap-2">
          <Piano aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          {t('parts.title')}
        </span>
      }
      fold={fold}
    >
      <Group surface="panel" label={t('parts.title')}>
        {head}
        <Row
          as="switch"
          title={t('parts.all')}
          checked={inSight === parts.length}
          onCheckedChange={(on) => showOnly((id) => on || id === first)}
        />
      </Group>
      <div className="flex flex-col gap-2">
        {parts.map((part) => {
          const on = shown(part.id)
          const last = on && inSight === 1
          const eye = t(on ? 'parts.hide' : 'parts.show', { part: part.label })
          return (
            <div
              key={part.id}
              role="group"
              aria-label={part.label}
              className="flex min-h-15 items-center gap-1 card ps-4 pe-1.5 large-text:flex-wrap large-text:gap-y-0 large-text:pt-1.5"
            >
              <PartGlyph id={part.id} />
              <span
                className={cn(
                  'line-clamp-2 min-w-0 flex-1 text-base/snug hyphens-long-words wrap-break-word large-text:line-clamp-none large-text:py-1.5 large-text:basis-full',
                  !on && 'text-muted-foreground',
                )}
              >
                {part.label}
              </span>
              {parts.length > 1 ? (
                <Button
                  tone="ghost"
                  icon={SoloIcon}
                  label={t('parts.solo', { part: part.label })}
                  pressed={soloed(part.id)}
                  onClick={() => onStaves(withSolo(staves, [part.id], ids, 'show'))}
                />
              ) : null}
              <Button
                tone="ghost"
                icon={on ? Eye : EyeOff}
                label={eye}
                {...(last ? { reason: t('parts.last', { part: part.label }) } : {})}
                onClick={() => onStaves(withTrack(staves, part.id, { show: !on }))}
              />
            </div>
          )
        })}
      </div>
    </Group>
  )
}
