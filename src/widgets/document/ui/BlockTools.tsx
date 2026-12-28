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
import { ActionMenu, Button, RibbonTool } from '@piano/ui'
import { blockStart, fixedBlocks, moveBlockTo, selectedBlock } from '../model/doc-blocks'
import { nodeName } from './block-names'
import { blockActions } from './menus'

function blockAtY(editor: Editor, y: number): number | null {
  const { doc } = editor.state
  for (let index = fixedBlocks(doc); index < doc.childCount; index++) {
    const dom = editor.view.nodeDOM(blockStart(doc, index))
    if (!(dom instanceof HTMLElement)) continue
    const box = dom.getBoundingClientRect()
    if (box.height === 0) continue
    if (y >= box.top - 8 && y <= box.bottom + 8) return index
  }
  return null
}

function selectBlock(editor: Editor, index: number): void {
  const { view } = editor
  const at = blockStart(view.state.doc, index)
  view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, at)))
}

function startDrag(editor: Editor, index: number, event: DragEvent): void {
  selectBlock(editor, index)
  const { view } = editor
  const at = blockStart(view.state.doc, index)
  view.dragging = { slice: view.state.selection.content(), move: true }
  const dom = view.nodeDOM(at)
  if (dom instanceof HTMLElement) event.dataTransfer.setDragImage(dom, 0, 0)
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('text/plain', view.state.doc.child(index).textContent)
}

function endDrag(editor: Editor): void {
  editor.view.dragging = null
}

function dropTop(editor: Editor, frame: HTMLElement, index: number): number {
  const dom = editor.view.nodeDOM(blockStart(editor.state.doc, index))
  const top = frame.getBoundingClientRect().top
  return dom instanceof HTMLElement ? dom.getBoundingClientRect().top - top - 4 : 0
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
  look = 'bar',
}: {
  editor: Editor
  frame: RefObject<HTMLDivElement | null>
  look?: 'bar' | 'ribbon'
}) {
  const { t } = useTranslation('learn')
  const touch = useRef<{ y: number; moving: boolean } | null>(null)
  const [dropAt, setDropAt] = useState<{ index: number; top: number } | null>(null)
  const { node, index } = useChosenBlock(editor)
  const fingerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') return
    touch.current = { y: event.clientY, moving: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const fingerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const start = touch.current
    const box = frame.current
    if (!start || !box) return
    if (!start.moving && Math.abs(event.clientY - start.y) < DRAG_SLOP_PX) return
    start.moving = true
    const over = blockAtY(editor, event.clientY)
    if (over !== null) setDropAt({ index: over, top: dropTop(editor, box, over) })
  }
  const fingerUp = () => {
    const start = touch.current
    touch.current = null
    if (!start?.moving) return
    const tr = dropAt ? moveBlockTo(editor.state, index, dropAt.index) : null
    if (tr) editor.view.dispatch(closeHistory(tr))
    setDropAt(null)
  }
  const grip = {
    draggable: node !== null,
    disabled: node === null,
    className: 'shrink-0 cursor-grab touch-none active:cursor-grabbing',
    onPointerDown: fingerDown,
    onPointerMove: fingerMove,
    onPointerUp: fingerUp,
    onPointerCancel: () => {
      touch.current = null
      setDropAt(null)
    },
    onDragStart: (event: DragEvent) => startDrag(editor, index, event),
    onDragEnd: () => endDrag(editor),
  }
  return (
    <>
      {dropAt && frame.current
        ? createPortal(
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 h-1 rounded-full bg-primary"
              style={{ top: dropAt.top }}
            />,
            frame.current,
          )
        : null}
      {look === 'ribbon' ? (
        <RibbonTool icon={GripVertical} label={t('edit.doc.ribbon.drag')} {...grip} />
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
        disabled={node === null}
        className="shrink-0"
        onMouseDown={(event) => event.preventDefault()}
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
              onMouseDown={(event) => event.preventDefault()}
              onPointerDown={() => selectBlock(editor, index)}
            />
          }
          actions={blockActions(editor, index, t)}
        />
      ) : (
        <Button
          tone="ghost"
          disabled
          icon={Ellipsis}
          label={t('edit.doc.block')}
          className="shrink-0"
        />
      )}
    </>
  )
}
