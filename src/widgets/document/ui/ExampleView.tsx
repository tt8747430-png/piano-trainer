import { ItemPicture } from '@piano/ui/music'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { ImagePlus } from 'lucide-react'
import { Suspense, use } from 'react'
import { useTranslation } from 'react-i18next'
import { imageSource, type LessonBlock } from '@/entities/lesson'
import { inLocale, useFixedT } from '@/shared/i18n'
import { literalInline } from '@/shared/lib/inline-markup'
import { cn } from '@piano/ui/lib'
import { Button, KeysIcon, Chevron } from '@piano/ui'
import { answerText } from '../model/answer-kind'
import { blockReads } from '../model/block-examples'
import { carriedBlockOf, carriedStyleOf, inStyle } from '../model/carried'
import { plainOf } from '../model/line-words'
import { linkTile } from '../model/link-tile'
import { DocLocale } from './doc-locale'
import { DrawnBlock } from './DrawnBlock'
import { StyledBlock } from './LessonBlock'
import { OpenSettings } from './open-settings'
import { TableFields } from './TableFields'
import { WordsField } from './WordsField'

export function ExampleView(props: ReactNodeViewProps) {
  return (
    <Suspense fallback={<NodeViewWrapper />}>
      <ExampleBlock {...props} />
    </Suspense>
  )
}

function ExampleBlock({ node, updateAttributes, selected, editor, getPos }: ReactNodeViewProps) {
  const { t } = useTranslation('learn')
  const locale = use(DocLocale)
  const openSettings = use(OpenSettings)
  const block = carriedBlockOf(node.attrs['block'])
  const words = useFixedT(locale, 'learn')
  if (!block) return <NodeViewWrapper />
  const change = (next: LessonBlock) => updateAttributes({ block: next })
  const style = carriedStyleOf(node.attrs['style'])
  return (
    <NodeViewWrapper
      data-example={block.kind}
      data-chosen={selected ? '' : undefined}
      tabIndex={-1}
      onFocus={() => {
        const pos = getPos()
        if (!selected && pos !== undefined) editor.commands.setNodeSelection(pos)
      }}
      className={cn(
        "relative flex cursor-pointer flex-col gap-3 outline-none before:absolute before:inset-y-0 before:-left-4 before:w-1 before:rounded-full before:transition-colors before:duration-quick before:ease-out before:content-['']",
        selected ? 'before:bg-primary' : 'hover:before:bg-border',
      )}
    >
      {block.kind === 'question' || block.kind === 'link' ? (
        <StyledBlock style={style}>
          {block.kind === 'question' ? (
            <div className="flex flex-col gap-2 text-base">
              <WordsField
                needed
                label={t('edit.doc.ask')}
                value={plainOf(block.ask)[locale]}
                placeholder={words('edit.doc.ask')}
                className="h-auto min-h-11 resize-none rounded-none border-transparent bg-transparent focus:border-transparent focus:inset-ring-0 hover:border-transparent px-0 text-lg font-semibold shadow-none md:text-lg dark:bg-transparent"
                onChange={(ask) =>
                  change({ ...block, ask: inLocale(block.ask, locale, literalInline(ask)) })
                }
              />
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span
                  aria-hidden
                  className="inline-flex h-10 w-fit items-center gap-2 tile px-4 font-medium"
                >
                  <KeysIcon className="size-4" />
                  {words('question.answer')}
                </span>
                <span className="text-muted-foreground">
                  {t('edit.example.answerIs', { answer: answerText(block.answer) })}
                </span>
              </div>
            </div>
          ) : (
            <div className="card px-2">
              <div className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-1">
                <ItemPicture picture={{ kind: 'icon', ...linkTile(block.target) }} size="small" />
                <WordsField
                  needed
                  label={t('edit.doc.linkTitle')}
                  value={block.title[locale]}
                  placeholder={words('edit.doc.linkTitle')}
                  className="h-auto min-h-10 flex-1 resize-none rounded-none border-transparent bg-transparent focus:border-transparent focus:inset-ring-0 hover:border-transparent px-1 text-lg font-semibold shadow-none md:text-lg dark:bg-transparent"
                  onChange={(title) =>
                    change({ ...block, title: inLocale(block.title, locale, title) })
                  }
                />
                <Chevron opens="page" />
              </div>
            </div>
          )}
        </StyledBlock>
      ) : block.kind === 'table' ? (
        <TableFields block={block} onChange={change} />
      ) : block.kind === 'image' && blockReads(block) && imageSource(block.src) === null ? (
        <Button tone="quiet" icon={ImagePlus} className="self-start" onClick={() => openSettings()}>
          {t('edit.doc.imageEmpty')}
        </Button>
      ) : (
        <DrawnBlock block={inStyle(block, style)} />
      )}
    </NodeViewWrapper>
  )
}
