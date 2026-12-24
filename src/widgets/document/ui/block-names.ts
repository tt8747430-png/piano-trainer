import type { Node } from '@tiptap/pm/model'
import type { TFunction } from 'i18next'
import type { LessonBlock } from '@/entities/lesson'
import { carriedBlockOf } from '../model/carried'
import { DOC } from '../model/lesson-doc'
import type { Insertable } from './commands'

export const blockName = (block: LessonBlock) =>
  block.kind === 'note' && block.rule ? ('rule' as const) : block.kind

export function nodeName(node: Node, t: TFunction<'learn'>): string {
  const block = carriedBlockOf(node.attrs['block'])
  if (node.type.name === DOC.example && block) return t(`edit.blocks.${blockName(block)}`)
  if (node.type.name === DOC.note && node.childCount === 2) return t('edit.blocks.rule')
  switch (node.type.name) {
    case DOC.heading:
      return t(node.attrs['level'] === 3 ? 'edit.blocks.subheading' : 'edit.doc.kinds.heading')
    case DOC.title:
    case DOC.summary:
    case DOC.paragraph:
    case DOC.steps:
    case DOC.bullets:
    case DOC.note:
    case DOC.takeaway:
      return t(`edit.doc.kinds.${node.type.name}`)
    default:
      return t('edit.doc.kinds.paragraph')
  }
}

export const insertableName = (kind: Insertable, t: TFunction<'learn'>): string =>
  t(`edit.blocks.${kind}`)
