import { Eye, EyeOff, Piano } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFold } from '@/features/fold-section'
import { trackOf, withTrack, type PlayerStaves, type TrackId } from '@/features/practice'
import { cn } from '@/shared/lib'
import { PanelFold, SoloIcon, SwitchRow } from '@/shared/ui'
import type { ScoreTrack } from '@/widgets/practice-player'
import { PartGlyph, PartToggle } from './PartControls'

export function PartsFold({
  tracks,
  staves,
  onStaves,
}: {
  tracks: readonly ScoreTrack[]
  staves: PlayerStaves
  onStaves: (next: PlayerStaves) => void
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
  const soloed = (id: TrackId) =>
    parts.length > 1 && shown(id) && parts.every((part) => part.id === id || !shown(part.id))
  const first = parts[0]?.id
  return (
    <PanelFold icon={Piano} title={t('parts.title')} fold={fold}>
      <SwitchRow
        label={t('parts.all')}
        checked={inSight === parts.length}
        onCheckedChange={(on) => showOnly((id) => on || id === first)}
        className="min-h-11 w-full text-base"
      />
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
              className="flex min-h-15 items-center gap-1 card ps-4 pe-1.5"
            >
              <PartGlyph id={part.id} />
              <span
                className={cn('min-w-0 flex-1 truncate text-base', !on && 'text-muted-foreground')}
              >
                {part.label}
              </span>
              {parts.length > 1 ? (
                <PartToggle
                  label={t('parts.solo', { part: part.label })}
                  on={soloed(part.id)}
                  onPress={() =>
                    soloed(part.id) ? showOnly(() => true) : showOnly((id) => id === part.id)
                  }
                >
                  <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
                </PartToggle>
              ) : null}
              <button
                type="button"
                aria-label={eye}
                title={last ? t('parts.last', { part: part.label }) : eye}
                aria-pressed={on}
                aria-disabled={last || undefined}
                onClick={
                  last ? undefined : () => onStaves(withTrack(staves, part.id, { show: !on }))
                }
                className={cn(
                  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-pill hover:bg-muted',
                  last
                    ? 'cursor-default text-muted-foreground/60 hover:bg-transparent'
                    : on
                      ? 'text-foreground'
                      : 'text-muted-foreground',
                )}
              >
                {on ? (
                  <Eye aria-hidden className="size-6" strokeWidth={2} />
                ) : (
                  <EyeOff aria-hidden className="size-6" strokeWidth={2} />
                )}
              </button>
            </div>
          )
        })}
      </div>
    </PanelFold>
  )
}
