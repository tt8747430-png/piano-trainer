import { getI18n } from 'react-i18next'
import { toast } from './primitives/toast'

const TOAST_MS = 6000
const TOAST_WITH_ACTION_MS = 10_000

export const UNDO = 'undo'

export function say(
  line: string,
  action?: { label: string; onClick: () => void },
  type = 'said',
): void {
  const after = waiting
  waiting = undefined
  said += 1
  if (!after) toast.close()
  const id = toast.add({
    ...(after ? { id: after } : {}),
    title: line,
    type,
    timeout: action ? TOAST_WITH_ACTION_MS : TOAST_MS,
    priority: 'low',
    actionProps: action
      ? {
          children: action.label,
          onClick: () => {
            const before = said
            acting = id
            action.onClick()
            acting = undefined
            if (said === before) toast.close(id)
          },
        }
      : undefined,
  })
}

export function sayWhile(line: string): void {
  const from = acting
  said += 1
  if (!from) toast.close()
  const id = toast.add({
    ...(from ? { id: from } : {}),
    title: line,
    type: 'loading',
    timeout: 0,
    priority: 'low',
    actionProps: undefined,
    onClose: () => {
      if (waiting === id) waiting = undefined
    },
  })
  waiting = id
}

export function sayDone(): void {
  if (waiting) toast.close(waiting)
  waiting = undefined
}

let waiting: string | undefined
let acting: string | undefined
let said = 0

export function sayUndo(line: string, undo: (() => void) | null | undefined): void {
  if (undo) say(line, { label: getI18n().t('common:undo'), onClick: undo }, UNDO)
}
