import {
  Clipboard,
  Copy,
  Delete,
  Redo2,
  Scissors,
  LassoSelect,
  SquareDashedMousePointer,
  Undo2,
} from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LEFT_OUT_FILTERS, MARK_FILTERS, SELECT_FILTERS } from '../model/state'
import { type CommandId } from '../model/commands'
import { cn } from '@/shared/lib'
import { tipWithKeys, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { ActionMenu, ToolKey, Toolbar } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useScoreEditorContext } from '../model/editor-context'
import { useCommand, useCommandLabel } from '../model/use-command'

export const ACTION_BUTTON =
  'size-11 shrink-0 rounded-control border-0 bg-transparent p-0 shadow-none hover:bg-muted active:scale-100 aria-pressed:bg-chosen aria-pressed:text-foreground [&_svg]:size-5.5'

export const PHONE_ACTION = 'h-11 w-11 min-w-6 shrink text-muted-foreground'

export function Sep() {
  return <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
}

function ActKey({
  command,
  icon,
  phone,
  className,
}: {
  command: CommandId
  icon: ReactNode
  phone: boolean
  className: string
}) {
  const mac = useShortcutsPlatform()
  const { label, description, caps, state, reason, run } = useCommand(command)
  return (
    <ToolKey
      label={label}
      tip={phone || caps.length === 0 ? (description ?? label) : tipWithKeys(label, caps, mac)}
      tipSide="bottom"
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={!state.enabled}
      reason={reason}
      onClick={() => run('pointer')}
      className={className}
    >
      {icon}
    </ToolKey>
  )
}

export function UndoKeys({ phone = false, className }: { phone?: boolean; className: string }) {
  return (
    <>
      <ActKey
        command="score/undo"
        icon={<Undo2 aria-hidden />}
        phone={phone}
        className={className}
      />
      <ActKey
        command="score/redo"
        icon={<Redo2 aria-hidden />}
        phone={phone}
        className={className}
      />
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

export function EditActions({
  phone = false,
  inBar = false,
  layout,
}: {
  phone?: boolean
  inBar?: boolean
  layout?: ReactNode
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const labelOf = useCommandLabel()
  const look = cn(ACTION_BUTTON, phone ? PHONE_ACTION : 'text-foreground')
  const action = (command: CommandId, icon: ReactNode) => (
    <ActKey key={command} command={command} icon={icon} phone={phone} className={look} />
  )
  const groups = [
    [action('score/delete', <Delete aria-hidden />)],
    [<UndoKeys key="undo" phone={phone} className={look} />],
    [
      action('score/copy', <Copy aria-hidden />),
      action('score/cut', <Scissors aria-hidden />),
      action('score/paste', <Clipboard aria-hidden />),
      action('score/lasso', <LassoSelect aria-hidden />),
      <ActionMenu
        key="select"
        label={t('select.label')}
        align="end"
        trigger={<SquareDashedMousePointer aria-hidden />}
        render={<Button variant="ghost" aria-label={t('select.label')} className={look} />}
        actions={SELECT_COMMANDS.map(({ command, group }) => ({
          key: command,
          label: labelOf(command),
          ...(group === undefined ? {} : { group, unnamed: true }),
          onSelect: () => {
            actions.run(command, 'pointer')
          },
        }))}
      />,
    ],
  ]
  if (phone)
    return (
      <Toolbar
        label={t('editActions')}
        className={cn(
          'relative flex h-14 shrink-0 items-center justify-between',
          inBar
            ? 'z-dock -mt-15 mr-[7.75rem] ml-auto w-[calc(100vw-28.75rem)] max-w-96 overflow-x-auto overscroll-x-contain scrollbar-none'
            : 'z-under-dock bg-card px-3 small-phone:px-0 elevation-float',
        )}
      >
        {groups.flat()}
        {layout}
      </Toolbar>
    )
  return (
    <>
      {groups.map((group, index) => (
        <Fragment key={index}>
          {index > 0 ? <Sep /> : null}
          {group}
        </Fragment>
      ))}
    </>
  )
}
