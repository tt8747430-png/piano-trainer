import { useState } from 'react'
import { GraduationCap, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { newCustomName, staffNamesOf, type CustomLayout } from '@/entities/piece'
import { useScoreEditorContext, useUndoableEdit } from '@/features/edit-score'
import { Button, Field, Group, Row } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { useLayoutEdit } from './layout-edit'
import { SectionRows } from './LayoutSection'
import { useScoreLayouts } from './use-score-layouts'

export function NewLayoutRows() {
  const { t } = useTranslation('editor')
  const undoable = useUndoableEdit()
  const { draft, ref, format, players } = useLayoutEdit()
  const { show, add } = useScoreLayouts()
  const addStudentCopy = () => {
    const name = newCustomName(draft.layouts, t('layout.studentCopy'))
    undoable(
      () =>
        add({
          name,
          players: players.map((player) => player.id),
          format: { ...format, answers: 'hidden' },
        }),
      t('layout.studentCopyMade', { name }),
      () => show(ref),
    )
  }
  return (
    <Group label={t('layout.layouts.label')}>
      <Row
        lead={<Plus aria-hidden className="size-4" />}
        title={t('layout.custom.add')}
        onClick={() => add({ name: t('layout.custom.new') })}
      />
      <Row
        lead={<GraduationCap aria-hidden className="size-4" />}
        title={t('layout.studentCopy')}
        onClick={addStudentCopy}
      />
    </Group>
  )
}

export function CustomLayoutFields({ custom }: { custom: CustomLayout }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const undoable = useUndoableEdit()
  const { everyPlayer, nameOf } = useLayoutEdit()
  const name = staffNamesOf([custom], useLocale())[0] ?? ''
  const [text, setText] = useState<string | null>(null)
  const { id } = custom
  const keep = () => {
    if (text !== null && text.trim() !== '')
      actions.dispatch({ type: 'customLayout', edit: { kind: 'rename', id, name: text } })
    setText(null)
  }
  const choose = (player: string, on: boolean) =>
    actions.dispatch({
      type: 'customLayout',
      edit: {
        kind: 'players',
        id,
        players: everyPlayer
          .map((each) => each.id)
          .filter((each) => (each === player ? on : custom.players.includes(each))),
      },
    })
  const remove = () =>
    undoable(
      () => actions.dispatch({ type: 'customLayout', edit: { kind: 'remove', id } }),
      t('layout.custom.deleted', { name }),
    )
  return (
    <div role="group" aria-label={t('layout.custom.group')} className="flex flex-col gap-3">
      <Field
        label={t('layout.custom.name')}
        value={text ?? name}
        maxLength={60}
        enterKeyHint="done"
        onChange={setText}
        onBlur={keep}
        onKeyDown={(event) => {
          if (event.key === 'Enter') keep()
        }}
      />
      <Group tag="h3" surface="bare" title={t('layout.custom.players')}>
        <SectionRows>
          {everyPlayer.map((player) => (
            <Row
              as="switch"
              key={player.id}
              title={nameOf(player.id)}
              checked={custom.players.includes(player.id)}
              onCheckedChange={(on) => choose(player.id, on)}
            />
          ))}
        </SectionRows>
      </Group>
      <Button tone="destructive-ghost" className="-ms-4 self-start" onClick={remove}>
        {t('layout.custom.delete')}
      </Button>
    </div>
  )
}
