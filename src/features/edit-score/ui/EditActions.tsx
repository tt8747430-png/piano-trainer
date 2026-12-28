import {
  Clipboard,
  Copy,
  Delete,
  Redo2,
  Scissors,
  LassoSelect,
  SquareDashedMousePointer,
  Undo2,
  type LucideIcon,
} from 'lucide-react'
import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { LEFT_OUT_FILTERS, MARK_FILTERS, SELECT_FILTERS } from '../model/state'
import { type CommandId } from '../model/commands'
import { LAPTOP, tipWithKeys, useMediaQuery, useShortcutsPlatform } from '@piano/ui/lib'
import { ActionMenu, ToolSeparator, Button } from '@piano/ui'
import { useScoreEditorContext } from '../model/editor-context'
import { useCommand, useCommandLabel } from '../model/use-command'

export const PHONE_ACTION = 'max-lg:min-w-6 max-lg:shrink max-lg:text-muted-foreground'

function ActKey({ command, icon }: { command: CommandId; icon: LucideIcon }) {
  const laptop = useMediaQuery(LAPTOP)
  const mac = useShortcutsPlatform()
  const { label, description, caps, state, reason, run } = useCommand(command)
  return (
    <Button
      tone="ghost"
      icon={icon}
      label={label}
      title={!laptop || caps.length === 0 ? (description ?? label) : tipWithKeys(label, caps, mac)}
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={!state.enabled}
      {...(!state.enabled && reason ? { reason } : {})}
      onClick={() => run('pointer')}
      className={PHONE_ACTION}
    />
  )
}

export function UndoKeys() {
  return (
    <>
      <ActKey command="score/undo" icon={Undo2} />
      <ActKey command="score/redo" icon={Redo2} />
    </>
  )
}

interface SelectCommand {
  readonly command: CommandId
  readonly group?: string
}

const SELECT_COMMANDS: readonly SelectCommand[] = [
  { command: 'score/select-all' },
  { command: 'score/select-more' },
  { command: 'score/staff-above', group: 'staves' },
  { command: 'score/staff-below', group: 'staves' },
  ...SELECT_FILTERS.map((keep): SelectCommand => ({
    command: `score/filter-${keep}`,
    group: keep.startsWith('voice') ? 'voice' : 'edge',
  })),
  ...MARK_FILTERS.map((kind): SelectCommand => ({ command: `score/only-${kind}`, group: 'marks' })),
  ...LEFT_OUT_FILTERS.map((kind): SelectCommand => ({
    command: `score/leave-out-${kind}`,
    group: 'leaveOut',
  })),
]

export function EditActions() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const labelOf = useCommandLabel()
  const action = (command: CommandId, icon: LucideIcon) => (
    <ActKey key={command} command={command} icon={icon} />
  )
  const groups = [
    [action('score/delete', Delete)],
    [<UndoKeys key="undo" />],
    [
      action('score/copy', Copy),
      action('score/cut', Scissors),
      action('score/paste', Clipboard),
      action('score/lasso', LassoSelect),
      <ActionMenu
        key="select"
        button={
          <Button
            tone="ghost"
            icon={SquareDashedMousePointer}
            label={t('select.label')}
            className={PHONE_ACTION}
          />
        }
        label={t('select.label')}
        align="end"
        actions={SELECT_COMMANDS.map(({ command, group }) => ({
          key: command,
          label: labelOf(command),
          ...(group === undefined ? {} : { group }),
          onSelect: () => {
            actions.run(command, 'pointer')
          },
        }))}
      />,
    ],
  ]
  return (
    <>
      {groups.map((group, index) => (
        <Fragment key={index}>
          {index > 0 ? <ToolSeparator className="max-lg:hidden" /> : null}
          {group}
        </Fragment>
      ))}
    </>
  )
}
