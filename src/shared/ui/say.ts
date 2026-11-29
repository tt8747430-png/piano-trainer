import { i18n } from '@/shared/i18n'
import { toast } from './primitives/toast'

/** How long a toast stays: long enough to reach its Undo, short enough to be gone by the next act. */
export const TOAST_MS = 6000

/**
 * Says what was just done in a toast (Mindscape's, ADR 0106: "Moved to Hymns"), with what undoes it
 * where something does: announced politely, gone after a few seconds, at once by its Close or a
 * swipe. One at a time: a new one takes the place of the one before (whose Undo would act on
 * something since changed), and its action, once taken, closes it.
 */
export function say(line: string, action?: { label: string; onClick: () => void }): void {
  // What a wait ends in turns its toast in place; anything else replaces the toast before it.
  const after = waiting
  waiting = undefined
  if (!after) toast.close()
  const id = toast.add({
    ...(after ? { id: after } : {}),
    title: line,
    timeout: TOAST_MS,
    priority: 'low',
    ...(action
      ? {
          actionProps: {
            children: action.label,
            onClick: () => {
              toast.close(id)
              action.onClick()
            },
          },
        }
      : {}),
  })
}

/**
 * Says what is under way (Making the audio…) until the next toast takes its place: a wait longer
 * than a toast's few seconds is still said, and what it ends in (made, or failed) turns the same
 * toast in place, never a second one crossing it.
 */
export function sayWhile(line: string): void {
  toast.close()
  const id = toast.add({
    title: line,
    timeout: 0,
    priority: 'low',
    onClose: () => {
      if (waiting === id) waiting = undefined
    },
  })
  waiting = id
}

/** The toast saying what is under way, while it shows. */
let waiting: string | undefined

/** Says what was just done, with Undo, the one word every such toast carries, taking it back. */
export function sayUndo(line: string, undo: () => void): void {
  say(line, { label: i18n.t('common:undo'), onClick: undo })
}
