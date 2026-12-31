import { Plus, Trash2, TextCursorInput, ArrowUp, ArrowDown } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  flowCasts,
  flowOf,
  FLOW_TITLE_MAX,
  playersOf,
  usePlayerNames,
  type FlowId,
} from '@/entities/piece'
import { type MovementEdit, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { Group, Row, type MenuAction, ActionMenu, Field } from '@piano/ui'

function TitleField({ title, onDone }: { title: string; onDone: (title: string | null) => void }) {
  const { t } = useTranslation('editor')
  const [text, setText] = useState(title)
  return (
    <Field
      autoFocus
      label={t('movements.name')}
      labelHidden
      value={text}
      maxLength={FLOW_TITLE_MAX}
      onChange={setText}
      onBlur={() => onDone(text)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onDone(text)
        if (event.key === 'Escape') onDone(null)
      }}
      className="flex-1"
    />
  )
}

function MovementPlayers() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const names = usePlayerNames(draft)
  const players = playersOf(draft)
  const flow = flowOf(draft.flow ? { flow: draft.flow } : {})
  if (players.length < 2) return null
  const playing = flow.players ?? players.map((player) => player.id)
  const choose = (id: string, on: boolean) => {
    const next = on ? [...playing, id] : playing.filter((each) => each !== id)
    if (next.length === 0) return
    actions.dispatch({
      type: 'movement',
      edit: { kind: 'players', id: flow.id, players: next },
    })
  }
  return (
    <Group title={t('movements.players')}>
      {players.map((player) => (
        <Row
          key={player.id}
          as="check"
          title={names.get(player.id) ?? ''}
          checked={playing.includes(player.id)}
          onCheckedChange={(on) => choose(player.id, on)}
        />
      ))}
    </Group>
  )
}

export function MovementsList() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const flow = useEditorState((state) => state.draft.flow)
  const [renaming, setRenaming] = useState<FlowId | null>(null)
  const focus = flow ? { flow } : {}
  const casts = flowCasts(focus)
  const shown = flowOf(focus).id
  const edit = (change: MovementEdit) => actions.dispatch({ type: 'movement', edit: change })
  return (
    <>
      <Group label={t('movements.label')}>
        {casts.map((cast, at) => {
          const name = cast.title ?? t('movements.untitled', { n: at + 1 })
          if (renaming === cast.id)
            return (
              <Row
                key={cast.id}
                as="static"
                title={
                  <TitleField
                    title={cast.title ?? ''}
                    onDone={(title) => {
                      if (title !== null && title.trim() !== (cast.title ?? ''))
                        edit({ kind: 'rename', id: cast.id, title })
                      setRenaming(null)
                    }}
                  />
                }
              />
            )
          const more: MenuAction[] = [
            {
              key: 'rename',
              label: t('movements.rename'),
              icon: TextCursorInput,
              onSelect: () => setRenaming(cast.id),
            },
            {
              key: 'earlier',
              label: t('movements.earlier'),
              icon: ArrowUp,
              hidden: at === 0,
              onSelect: () => edit({ kind: 'move', id: cast.id, by: -1 }),
            },
            {
              key: 'later',
              label: t('movements.later'),
              icon: ArrowDown,
              hidden: at === casts.length - 1,
              onSelect: () => edit({ kind: 'move', id: cast.id, by: 1 }),
            },
            {
              key: 'delete',
              label: t('movements.delete'),
              icon: Trash2,
              destructive: true,
              hidden: casts.length < 2,
              onSelect: () => edit({ kind: 'delete', id: cast.id }),
            },
          ]
          return (
            <Row
              key={cast.id}
              title={name}
              current={cast.id === shown}
              onClick={() => edit({ kind: 'show', id: cast.id })}
              controls={<ActionMenu label={t('movements.more', { name })} actions={more} />}
            />
          )
        })}
        <Row
          tone="link"
          icon={Plus}
          title={t('movements.new')}
          onClick={() => edit({ kind: 'add' })}
        />
      </Group>
      {casts.length > 1 ? <MovementPlayers /> : null}
    </>
  )
}
