import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { FilePen } from 'lucide-react'
import { use, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Group, Sheet } from '@piano/ui'
import { LAPTOP, useElementSize, useMediaQuery } from '@piano/ui/lib'
import { imageSource, type LessonBlock } from '@/entities/lesson'
import { sanitiseStyle, type BlockStyle } from '@/shared/lib/style'
import { carriedBlockOf, inStyle } from '../model/carried'
import { blockStart, fixedBlocks, selectedBlock } from '../model/doc-blocks'
import { BlockFields } from './BlockFields'
import { nodeName } from './block-names'
import { DocLocale } from './doc-locale'
import { DrawnBlock } from './DrawnBlock'
import { StyledBlock } from './LessonBlock'
import { OpenScore } from './open-score'
import { StyleEditor } from './StyleEditor'

function setAttribute(editor: Editor, index: number, name: 'block' | 'style', value: unknown) {
  const { state, view } = editor
  view.dispatch(state.tr.setNodeAttribute(blockStart(state.doc, index), name, value))
}

function notesBefore(editor: Editor, index: number): number {
  const { doc } = editor.state
  let count = 0
  for (let at = 0; at < index; at++)
    if (carriedBlockOf(doc.child(at).attrs['block'])?.kind === 'notes') count += 1
  return count
}

const TALLEST_SAMPLE = 272

function WholeBlock({ block }: { block: LessonBlock }) {
  const drawn = useRef<HTMLDivElement>(null)
  const { height } = useElementSize(drawn)
  const scale = height > TALLEST_SAMPLE ? TALLEST_SAMPLE / height : 1
  return (
    <div inert style={{ height: height * scale }}>
      <div ref={drawn} className="origin-top" style={{ scale }}>
        <DrawnBlock block={block} />
      </div>
    </div>
  )
}

function StyleSample({
  block,
  text,
  style,
}: {
  block: LessonBlock | null
  text: string
  style: BlockStyle | null
}) {
  const locale = use(DocLocale)
  if (block && block.kind !== 'question')
    return block.kind === 'image' && imageSource(block.src) === null ? null : (
      <WholeBlock block={inStyle(block, style)} />
    )
  return (
    <StyledBlock style={style}>
      <p className="line-clamp-2 text-lg">{block?.ask[locale] || text}</p>
    </StyledBlock>
  )
}

export function BlockSettings({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation(['learn', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const openScore = use(OpenScore)
  const { node, index } = useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const at = selectedBlock(each.state)
      const chosen = at < fixedBlocks(each.state.doc) ? null : each.state.doc.maybeChild(at)
      return { node: chosen, index: at }
    },
  })
  const saved: unknown = node?.attrs['style']
  const style = saved ? sanitiseStyle(saved) : null
  const setStyle = (next: BlockStyle | null) => setAttribute(editor, index, 'style', next)
  const block = node?.isAtom ? carriedBlockOf(node.attrs['block']) : null
  const name = node ? nodeName(node, t) : t('learn:edit.doc.block')
  const styling = node ? (
    <div className="flex flex-col gap-5">
      {laptop ? null : (
        <StyleSample block={block} text={node.textContent.trim() || name} style={style} />
      )}
      <StyleEditor value={style} onChange={setStyle} />
    </div>
  ) : null
  return (
    <Sheet laptop="side" open={open} onOpenChange={onOpenChange} title={name}>
      {node ? (
        <div key={`${index}-${name}`} className="flex flex-col gap-8">
          {block ? (
            <div className="flex flex-col gap-4">
              <BlockFields
                block={block}
                onChange={(next: LessonBlock) => setAttribute(editor, index, 'block', next)}
              />
              {block.kind === 'notes' && openScore ? (
                <Button
                  tone="outline"
                  icon={FilePen}
                  className="self-start"
                  onClick={() => openScore(notesBefore(editor, index))}
                >
                  {t('learn:edit.doc.editMusic')}
                </Button>
              ) : null}
            </div>
          ) : null}
          {block ? (
            <Group surface="bare" level="section" title={t('learn:edit.doc.style')}>
              {styling}
            </Group>
          ) : (
            styling
          )}
        </div>
      ) : (
        <p className="text-muted-foreground">{t('learn:edit.doc.noBlock')}</p>
      )}
    </Sheet>
  )
}
