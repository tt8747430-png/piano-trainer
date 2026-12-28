import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DOCKED_FIELD_HOOK } from '@/features/edit-score'
import { useKeyboardHeight } from '@/shared/lib'
import { SLOT_HOOK, useElementSize } from '@piano/ui/lib'

const GAP = 8
const DOCKED_GAP = 6

export function useSheetCovered(docked: HTMLElement | null) {
  const sheet = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  const { height: floated } = useElementSize(foot)
  const keyboard = useKeyboardHeight()
  const [typedOver, setTypedOver] = useState(0)
  useLayoutEffect(() => {
    const box = sheet.current
    if (keyboard === 0 || !box || !docked) return
    const bar = document.querySelector(DOCKED_FIELD_HOOK.any)?.getBoundingClientRect().height ?? 0
    const barTop = docked.getBoundingClientRect().top - bar - DOCKED_GAP
    setTypedOver(Math.max(0, Math.round(box.getBoundingClientRect().bottom - barTop)))
  }, [keyboard, docked])
  const below = Math.max(floated, docked && keyboard > 0 ? typedOver : 0)
  useEffect(() => {
    const box = sheet.current
    const caret = box?.querySelector(SLOT_HOOK.is('caret'))
    if (!box || !caret || below === 0) return
    const mark = caret.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    const foot = view.bottom - below - GAP
    if (mark.bottom > foot)
      box.scrollBy({ top: Math.min(mark.bottom - foot + GAP, mark.top - view.top) })
  }, [below])
  return { sheet, foot, covered: below + GAP }
}
