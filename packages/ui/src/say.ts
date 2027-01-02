import { getI18n } from 'react-i18next'
import { toast } from './primitives/toast'

const TOAST_MS = 6000
const TOAST_WITH_ACTION_MS = 10_000

export const UNDO = 'undo'

export type WatchChanges = (changed: () => void) => () => void

export function say(
  line: string,
  action?: { label: string; onClick: () => void },
  type = 'said',
  changes?: WatchChanges,
): void {
  const after = waiting
  waiting = undefined
  said += 1
  if (!after) toast.close()
  let stopWatching: (() => void) | undefined
  const settle = () => {
    stopWatching?.()
    stopWatching = undefined
  }
  let acted = false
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
            if (acted) return
            acted = true
            settle()
            const before = said
            acting = id
            try {
              action.onClick()
            } finally {
              acting = undefined
              if (said === before) toast.close(id)
            }
          },
        }
      : undefined,
    onClose: settle,
  })
  stopWatching = changes?.(() => {
    settle()
    toast.close(id)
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

export function sayUndo(
  line: string,
  undo: (() => void) | null | undefined,
  changes?: WatchChanges,
): void {
  if (undo) say(line, { label: getI18n().t('common:undo'), onClick: undo }, UNDO, changes)
}
