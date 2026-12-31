import { Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { barsOf, NOTE_SPACING, SYSTEM_ROOM } from '@/entities/piece'
import { barNumber, chosenBars, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { Button, Group, Slider } from '@piano/ui'
import { useLayoutEdit, useRounded } from './layout-edit'
import { LineButton } from './LineButton'

function Removable({
  label,
  onRemove,
  children,
}: {
  label: string
  onRemove: () => void
  children: ReactNode
}) {
  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">{children}</div>
      <Button tone="ghost" label={label} icon={Trash2} onClick={onRemove} />
    </div>
  )
}

export function SpacingChanges() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { draft, layout } = useLayoutEdit()
  const rounded = useRounded()
  const chosen = useEditorState((state) => chosenBars(state).from)
  const bars = barsOf(draft)
  const changes = bars.flatMap(({ index, bar: { noteSpacing } }) =>
    noteSpacing === undefined ? [] : [{ index, noteSpacing, bar: barNumber(draft, index) }],
  )
  const inForce = changes.findLast(({ index }) => index <= chosen)?.noteSpacing ?? 'layout'
  const bar = barNumber(draft, chosen)
  const set = (index: number, spacing: number | 'layout' | undefined) =>
    actions.dispatch({ type: 'noteSpacing', bar: index, spacing })
  const reason =
    chosen === 0
      ? t('layout.spacingStart')
      : changes.some(({ index }) => index === chosen)
        ? t('layout.spacingChanged', { bar })
        : undefined
  return (
    <Group level="field" tag="h4" surface="bare" title={t('layout.spacingChanges')}>
      {changes.map(({ index, noteSpacing, bar: number }) => (
        <Removable
          key={index}
          label={t('layout.spacingRemove', { bar: number })}
          onRemove={() => set(index, undefined)}
        >
          {noteSpacing === 'layout' ? (
            <p className="py-2 text-sm">{t('layout.spacingLayout', { bar: number })}</p>
          ) : (
            <Slider
              label={t('layout.spacingFrom', { bar: number })}
              {...NOTE_SPACING}
              value={noteSpacing}
              said={rounded}
              onCommit={(value) => set(index, value)}
            />
          )}
        </Removable>
      ))}
      <Button
        tone="quiet"
        reason={reason}
        onClick={() => set(chosen, inForce === 'layout' ? layout.noteSpacing : inForce)}
      >
        {t('layout.spacingHere', { bar })}
      </Button>
      {inForce !== 'layout' && reason === undefined ? (
        <Button tone="quiet" onClick={() => set(chosen, 'layout')}>
          {t('layout.spacingBack', { bar })}
        </Button>
      ) : null}
    </Group>
  )
}

export function MovedSystems() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { draft } = useLayoutEdit()
  const move = (bar: number, room: number) => actions.dispatch({ type: 'moveSystem', bar, room })
  return (
    <Group level="field" tag="h4" surface="bare" title={t('layout.systemRooms')}>
      {barsOf(draft).flatMap(({ index, bar: { systemRoom } }) => {
        if (systemRoom === undefined) return []
        const bar = barNumber(draft, index)
        return (
          <Removable
            key={index}
            label={t('layout.systemReset', { bar })}
            onRemove={() => move(index, 0)}
          >
            <Slider
              label={t('layout.systemAt', { bar })}
              unit={t('layout.units.spaces')}
              {...SYSTEM_ROOM}
              value={systemRoom}
              onCommit={(room) => move(index, room)}
            />
          </Removable>
        )
      })}
      <div className="flex flex-wrap gap-2">
        <LineButton command="score/system-up" />
        <LineButton command="score/system-down" />
      </div>
    </Group>
  )
}
