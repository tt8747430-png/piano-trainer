import { ItemPicture } from '@piano/ui/music'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { ImagePlus } from 'lucide-react'
import { Component, Suspense, use, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { imageSource, type LessonBlock } from '@/entities/lesson'
import { useFixedT } from '@/shared/i18n'
import { cn, type LocalText } from '@piano/ui/lib'
import type { BlockStyle } from '@/shared/lib/style'
import { Button, KeysIcon, Chevron } from '@piano/ui'
import { Textarea } from '@piano/ui/primitives/textarea'
import { blockReads } from '../model/block-examples'
import { carriedBlockOf, carriedStyleOf, inStyle } from '../model/carried'
import { linkTile } from '../model/link-tile'
import { DocLocale } from './doc-locale'
import { LessonBlock as Shown, StyledBlock } from './LessonBlock'
import { OpenSettings } from './open-settings'
import { TableFields } from './TableFields'

class Drawn extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const InStyle = ({ style, children }: { style: BlockStyle | null; children: ReactNode }) =>
  style ? <StyledBlock style={style}>{children}</StyledBlock> : children

function WordsLine({
  label,
  value,
  placeholder,
  onChange,
  className,
}: {
  label: string
  value: LocalText
  placeholder: string
  onChange: (text: LocalText) => void
  className?: string
}) {
  const locale = use(DocLocale)
  const [left, setLeft] = useState(false)
  return (
    <Textarea
      aria-label={label}
      lang={locale}
      rows={1}
      value={value[locale]}
      placeholder={placeholder}
      aria-invalid={(left && value[locale].trim() === '') || undefined}
      onBlur={() => setLeft(true)}
      className={cn('min-h-10 resize-none', className)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.preventDefault()
      }}
      onChange={(event) => onChange({ ...value, [locale]: event.target.value.replace(/\n/g, ' ') })}
    />
  )
}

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
  const shown = inStyle(block, style)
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
        "relative my-3 flex cursor-pointer flex-col gap-3 outline-none before:absolute before:inset-y-0 before:-left-4 before:w-1 before:rounded-full before:transition-colors before:duration-quick before:ease-out before:content-['']",
        selected ? 'before:bg-primary' : 'hover:before:bg-border',
      )}
    >
      {block.kind === 'question' || block.kind === 'link' ? (
        <InStyle style={style}>
          {block.kind === 'question' ? (
            <div className="flex flex-col gap-2 text-base">
              <WordsLine
                label={t('edit.doc.ask')}
                value={block.ask}
                placeholder={words('edit.doc.ask')}
                className="h-auto min-h-11 rounded-none border-transparent bg-transparent focus:border-transparent focus:inset-ring-0 hover:border-transparent px-0 text-lg font-semibold shadow-none md:text-lg dark:bg-transparent"
                onChange={(ask) => change({ ...block, ask })}
              />
              <span
                aria-hidden
                className="inline-flex h-10 w-fit items-center gap-2 rounded-control border border-border px-4 text-sm font-medium"
              >
                <KeysIcon className="size-4" />
                {words('question.answer')}
              </span>
            </div>
          ) : (
            <div className="card px-2">
              <div className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-1">
                <ItemPicture picture={{ kind: 'icon', ...linkTile(block.target) }} size="small" />
                <WordsLine
                  label={t('edit.doc.linkTitle')}
                  value={block.title}
                  placeholder={words('edit.doc.linkTitle')}
                  className="h-auto min-h-10 flex-1 rounded-none border-transparent bg-transparent focus:border-transparent focus:inset-ring-0 hover:border-transparent px-1 text-lg font-semibold shadow-none md:text-lg dark:bg-transparent"
                  onChange={(title) => change({ ...block, title })}
                />
                <Chevron opens="page" />
              </div>
            </div>
          )}
        </InStyle>
      ) : block.kind === 'table' ? (
        <TableFields block={block} onChange={change} />
      ) : blockReads(block) ? (
        <Drawn
          key={JSON.stringify(shown)}
          fallback={<p className="text-sm text-muted-foreground">{t('edit.doc.notShown')}</p>}
        >
          {shown.kind === 'question' ? null : shown.kind === 'image' &&
            imageSource(shown.src) === null ? (
            <Button
              tone="quiet"
              icon={ImagePlus}
              className="self-start"
              onClick={() => openSettings()}
            >
              {t('edit.doc.imageEmpty')}
            </Button>
          ) : (
            <Shown block={shown} />
          )}
        </Drawn>
      ) : (
        <p className="rounded-card bg-muted p-4 text-sm text-muted-foreground">
          {t('edit.doc.notShown')}
        </p>
      )}
    </NodeViewWrapper>
  )
}
