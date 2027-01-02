import { Group, KeysIcon, Row, Button, SoloIcon } from '@piano/ui'
import type { ReactNode } from 'react'
import { Eye, EyeOff, Music, Piano } from 'lucide-react'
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
import { isSingleStaff } from '@piano/music/notation'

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
      {head || parts.length > 1 ? (
        <Group>
          {head}
          {parts.length > 1 ? (
            <Row
              as="switch"
              title={t('parts.all')}
              checked={inSight === parts.length}
              onCheckedChange={(on) => showOnly((id) => on || id === first)}
            />
          ) : null}
        </Group>
      ) : null}
      <Group label={t('parts.title')}>
        {parts.map((part) => {
          const on = shown(part.id)
          const last = on && inSight === 1
          return (
            <Row
              key={part.id}
              as="static"
              icon={isSingleStaff(part.id) ? Music : KeysIcon}
              title={part.label}
              controls={
                <>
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
                    label={t(on ? 'parts.hide' : 'parts.show', { part: part.label })}
                    {...(last ? { reason: t('parts.last', { part: part.label }) } : {})}
                    onClick={() => onStaves(withTrack(staves, part.id, { show: !on }))}
                  />
                </>
              }
            />
          )
        })}
      </Group>
    </Group>
  )
}
