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
import { useShallow } from 'zustand/react/shallow'
import {
  copyTarget,
  LEFT_OUT_FILTERS,
  MARK_FILTERS,
  SELECT_FILTERS,
  whyNoPaste,
} from '@/features/edit-score'
import { cn } from '@/shared/lib'
import { modifierCaps, tipWithKeys, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { ActionMenu, ToolKey, Toolbar } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

export const ACTION_BUTTON =
  'size-11 shrink-0 rounded-control border-0 bg-transparent p-0 shadow-none hover:bg-muted active:scale-100 aria-pressed:text-primary-deep [&_svg]:size-5.5'

export function Sep() {
  return <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
}

export function UndoKeys({ phone = false, className }: { phone?: boolean; className: string }) {
  const { t } = useTranslation('editor')
  const { actions, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const canUndo = useEditorState((state) => state.past.length > 0)
  const canRedo = useEditorState((state) => state.future.length > 0)
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const keys = [
    {
      edit: 'undo',
      icon: <Undo2 aria-hidden />,
      combo: [mod, 'Z'],
      off: !canUndo,
      none: 'reason.nothingToUndo',
    },
    {
      edit: 'redo',
      icon: <Redo2 aria-hidden />,
      combo: [shift, mod, 'Z'],
      off: !canRedo,
      none: 'reason.nothingToRedo',
    },
  ] as const
  return keys.map(({ edit, icon, combo, off, none }) => (
    <ToolKey
      key={edit}
      label={t(edit)}
      tip={phone ? t(edit) : tipWithKeys(t(edit), combo, mac)}
      tipSide="bottom"
      disabled={off || recording}
      reason={t(recording ? 'reason.whileRecording' : none)}
      onClick={() => actions.dispatch({ type: edit })}
      className={className}
    >
      {icon}
    </ToolKey>
  ))
}

export function EditActions({ phone = false }: { phone?: boolean }) {
  const { t } = useTranslation('editor')
  const { actions, takes, view } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const copies = useEditorState(useShallow(copyTarget)) !== null
  const noPaste = useEditorState(whyNoPaste)
  const mac = useShortcutsPlatform()
  const { mod } = modifierCaps(mac)
  const clip = (edit: 'copy' | 'cut' | 'paste') => actions.dispatch({ type: 'clip', edit })
  const action = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    key: readonly string[],
    disabled?: { when: boolean; reason: string },
  ) => (
    <ToolKey
      key={label}
      label={label}
      tip={phone ? label : tipWithKeys(label, key, mac)}
      tipSide="bottom"
      disabled={disabled?.when}
      reason={disabled?.reason}
      onClick={onClick}
      className={cn(ACTION_BUTTON, phone ? 'text-muted-foreground' : 'text-foreground')}
    >
      {icon}
    </ToolKey>
  )
  const groups = [
    [
      action(
        t('deleteNotes'),
        <Delete aria-hidden />,
        () => actions.dispatch({ type: 'delete' }),
        [mac ? '⌦' : 'Delete'],
        { when: recording, reason: t('reason.whileRecording') },
      ),
    ],
    [
      <UndoKeys
        key="undo"
        phone={phone}
        className={cn(ACTION_BUTTON, phone ? 'text-muted-foreground' : 'text-foreground')}
      />,
    ],
    [
      action(t('copy'), <Copy aria-hidden />, () => clip('copy'), [mod, 'C'], {
        when: !copies,
        reason: t('clip.nothing'),
      }),
      action(t('cut'), <Scissors aria-hidden />, () => clip('cut'), [mod, 'X'], {
        when: !copies || recording,
        reason: t(recording ? 'reason.whileRecording' : 'clip.nothing'),
      }),
      action(t('paste'), <Clipboard aria-hidden />, () => clip('paste'), [mod, 'V'], {
        when: noPaste !== null || recording,
        reason: t(recording ? 'reason.whileRecording' : `clip.${noPaste ?? 'empty'}`),
      }),
      <ToolKey
        key="lasso"
        label={t('lasso.label')}
        tip={t('lasso.tip')}
        tipSide="bottom"
        pressed={view.lasso}
        disabled={recording}
        reason={t('reason.whileRecording')}
        onClick={() => view.setLasso(!view.lasso)}
        className={cn(ACTION_BUTTON, phone ? 'text-muted-foreground' : 'text-foreground')}
      >
        <LassoSelect aria-hidden />
      </ToolKey>,
      <ActionMenu
        key="select"
        label={t('select.label')}
        align="end"
        trigger={<SquareDashedMousePointer aria-hidden />}
        render={
          <Button
            variant="ghost"
            aria-label={t('select.label')}
            className={cn(ACTION_BUTTON, phone ? 'text-muted-foreground' : 'text-foreground')}
          />
        }
        actions={[
          {
            key: 'all',
            label: t('select.all'),
            onSelect: () => actions.dispatch({ type: 'selectAll' }),
          },
          {
            key: 'more',
            label: t('select.more'),
            onSelect: () => actions.dispatch({ type: 'selectMore' }),
          },
          {
            key: 'staffAbove',
            label: t('select.staffAbove'),
            group: 'staves',
            unnamed: true,
            onSelect: () => actions.dispatch({ type: 'reachStaff', direction: 1, far: false }),
          },
          {
            key: 'staffBelow',
            label: t('select.staffBelow'),
            group: 'staves',
            unnamed: true,
            onSelect: () => actions.dispatch({ type: 'reachStaff', direction: -1, far: false }),
          },
          ...SELECT_FILTERS.map((keep) => ({
            key: keep,
            label: t(`select.${keep}`),
            group: keep.startsWith('voice') ? 'voice' : 'edge',
            unnamed: true,
            onSelect: () => actions.dispatch({ type: 'filter', keep }),
          })),
          ...MARK_FILTERS.map((kind) => ({
            key: kind,
            label: t(`select.${kind}`),
            group: 'marks',
            unnamed: true,
            onSelect: () => actions.dispatch({ type: 'marksOnly', kind }),
          })),
          ...LEFT_OUT_FILTERS.map((kind) => ({
            key: `leaveOut-${kind}`,
            label: t(`select.leaveOut.${kind}`),
            group: 'leaveOut',
            unnamed: true,
            onSelect: () => actions.dispatch({ type: 'leaveOut', kind }),
          })),
        ]}
      />,
    ],
  ]
  if (phone)
    return (
      <Toolbar
        label={t('editActions')}
        className="relative z-under-dock flex h-14 shrink-0 items-center justify-between bg-card px-3 elevation-float"
      >
        {groups.flat()}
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
