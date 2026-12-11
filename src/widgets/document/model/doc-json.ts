import type { JSONContent } from '@tiptap/core'
import type { DocNode } from './lesson-doc'

export function toEditorJson(node: DocNode): JSONContent {
  const { content, marks, ...rest } = node
  return {
    ...rest,
    ...(content ? { content: content.map(toEditorJson) } : {}),
    ...(marks ? { marks: [...marks] } : {}),
  }
}

export function fromEditorJson(json: JSONContent): DocNode {
  const { type = '', attrs, content, marks, text } = json
  return {
    type,
    ...(attrs ? { attrs } : {}),
    ...(content ? { content: content.map(fromEditorJson) } : {}),
    ...(marks ? { marks } : {}),
    ...(text === undefined ? {} : { text }),
  }
}
