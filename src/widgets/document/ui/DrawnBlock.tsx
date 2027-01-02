import { Component, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { LessonBlock as Block } from '@/entities/lesson'
import { blockReads } from '../model/block-examples'
import { playedPattern } from '../model/pattern-example'
import { LessonBlock } from './LessonBlock'

class Guard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function DrawnBlock({ block }: { block: Block }) {
  const { t } = useTranslation('learn')
  const notShown = (
    <p className="rounded-card bg-muted p-4 text-sm text-muted-foreground">
      {t('edit.doc.notShown')}
    </p>
  )
  if (block.kind === 'question' || !blockReads(block)) return notShown
  if (block.kind === 'pattern' && !playedPattern(block)) return notShown
  return (
    <Guard key={JSON.stringify(block)} fallback={notShown}>
      <LessonBlock block={block} />
    </Guard>
  )
}
