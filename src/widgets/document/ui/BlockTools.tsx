import { followDrag, keepFocus } from '@piano/ui/lib'
import type { Editor } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { NodeSelection } from '@tiptap/pm/state'
import { useEditorState } from '@tiptap/react'
import { Ellipsis, GripVertical, SlidersHorizontal } from 'lucide-react'
import {
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Button } from '@piano/ui'
import { blockStart, fixedBlocks, moveBlockTo, selectedBlock } from '../model/doc-blocks'
import { nodeName } from './block-names'
import { blockActions } from './menus'

function blockBox(editor: Editor, index: number): DOMRect | null {
  const dom = editor.view.nodeDOM(blockStart(editor.state.doc, index))
  const box = dom instanceof HTMLElement ? dom.getBoundingClientRect() : null
  return box && box.height > 0 ? box : null
}

interface Landing {
  gap: number
  top: number
}

function landingAt(
  editor: Editor,
  frame: HTMLElement,
  { clientX, clientY }: { clientX: number; clientY: number },
): Landing | null {
  if (!frame.contains(document.elementFromPoint(clientX, clientY))) return null
  const { doc } = editor.state
  const from = frame.getBoundingClientRect().top
  let landing: Landing | null = null
  for (let index = fixedBlocks(doc); index < doc.childCount; index++) {
    const box = blockBox(editor, index)
    if (!box) continue
    if (clientY < box.top + box.height / 2) return { gap: index, top: box.top - from - 4 }
    landing = { gap: index + 1, top: box.bottom - from }
  }
  return landing
}

function land(editor: Editor, from: number, { gap }: Landing): void {
  const tr = moveBlockTo(editor.state, from, gap > from ? gap - 1 : gap)
  if (tr) editor.view.dispatch(closeHistory(tr))
}

function selectBlock(editor: Editor, index: number): void {
  const { view } = editor
  const at = blockStart(view.state.doc, index)
  view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, at)))
}

function followBlock(
  editor: Editor,
  frame: HTMLElement,
  index: number,
  show: (landing: Landing | null) => void,
): () => void {
  const following = new AbortController()
  const { signal } = following
  let landing: Landing | null = null
  const over = (event: globalThis.DragEvent) => {
    landing = landingAt(editor, frame, event)
    show(landing)
    if (!landing) return
    event.preventDefault()
    event.stopPropagation()
  }
  const drop = (event: globalThis.DragEvent) => {
    if (!landing) return
    event.preventDefault()
    event.stopPropagation()
    land(editor, index, landing)
    editor.view.focus()
  }
  document.addEventListener('dragover', over, { capture: true, signal })
  document.addEventListener('drop', drop, { capture: true, signal })
  return () => following.abort()
}

const DRAG_SLOP_PX = 8

function useChosenBlock(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const { doc } = each.state
      const index = selectedBlock(each.state)
      return { index, node: index < fixedBlocks(doc) ? null : doc.maybeChild(index) }
    },
  })
}

export function BlockGrip({
  editor,
  frame,
  named = false,
}: {
  editor: Editor
  frame: RefObject<HTMLDivElement | null>
  named?: boolean
}) {
  const { t } = useTranslation('learn')
  const [landing, setLanding] = useState<Landing | null>(null)
  const stopFollowing = useRef<(() => void) | null>(null)
  const { node, index } = useChosenBlock(editor)
  const fingerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') return
    const from = event.clientY
    let at: Landing | null = null
    let moving = false
    followDrag(
      event,
      (move) => {
        moving ||= Math.abs(move.clientY - from) >= DRAG_SLOP_PX
        if (!frame.current || !moving) return
        at = landingAt(editor, frame.current, move)
        setLanding(at)
      },
      () => {
        if (at) land(editor, index, at)
      },
      () => setLanding(null),
    )
  }
  const mouseStart = (event: DragEvent) => {
    if (!frame.current) return
    selectBlock(editor, index)
    const dom = editor.view.nodeDOM(blockStart(editor.state.doc, index))
    if (dom instanceof HTMLElement) event.dataTransfer.setDragImage(dom, 0, 0)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', editor.state.doc.child(index).textContent)
    stopFollowing.current = followBlock(editor, frame.current, index, setLanding)
  }
  const mouseEnd = () => {
    stopFollowing.current?.()
    stopFollowing.current = null
    setLanding(null)
  }
  const grip = node
    ? {
        draggable: true,
        className: 'shrink-0 cursor-grab touch-none active:cursor-grabbing',
        onPointerDown: fingerDown,
        onDragStart: mouseStart,
        onDragEnd: mouseEnd,
      }
    : { reason: t('edit.doc.blockFirst'), className: 'shrink-0' }
  return (
    <>
      {landing && frame.current
        ? createPortal(
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-primary"
              style={{ top: landing.top }}
            />,
            frame.current,
          )
        : null}
      {named ? (
        <Button tone="ghost" icon={GripVertical} {...grip}>
          {t('edit.doc.ribbon.drag')}
        </Button>
      ) : (
        <Button tone="ghost" icon={GripVertical} label={t('edit.doc.move')} {...grip} />
      )}
    </>
  )
}

export function BlockTools({
  editor,
  frame,
  onSettings,
}: {
  editor: Editor
  frame: RefObject<HTMLDivElement | null>
  onSettings: () => void
}) {
  const { t } = useTranslation('learn')
  const { node, index } = useChosenBlock(editor)
  const name = node ? nodeName(node, t) : ''
  return (
    <>
      <BlockGrip editor={editor} frame={frame} />
      <Button
        tone="ghost"
        icon={SlidersHorizontal}
        label={t('edit.doc.settings')}
        {...(node ? {} : { reason: t('edit.doc.blockFirst') })}
        className="shrink-0"
        onMouseDown={keepFocus}
        onClick={onSettings}
      />
      {node ? (
        <ActionMenu
          label={t('edit.doc.blockMenu', { name })}
          button={
            <Button
              tone="ghost"
              icon={Ellipsis}
              label={t('edit.doc.blockMenu', { name })}
              title={t('edit.doc.block')}
              className="shrink-0"
              onMouseDown={keepFocus}
              onPointerDown={() => selectBlock(editor, index)}
            />
          }
          actions={blockActions(editor, index, t)}
        />
      ) : (
        <Button
          tone="ghost"
          reason={t('edit.doc.blockFirst')}
          icon={Ellipsis}
          label={t('edit.doc.block')}
          className="shrink-0"
        />
      )}
    </>
  )
}
