import { childrenOf, parseXml, textAt, XmlError, type XmlElement } from './xml'

export interface Opus {
  readonly title?: string
  readonly files: readonly string[]
}

const isElement = (child: XmlElement | string): child is XmlElement => typeof child !== 'string'

function filePath(href: string): string {
  try {
    return decodeURIComponent(href)
  } catch {
    return href
  }
}

const filesOf = (opus: XmlElement): string[] =>
  opus.children.filter(isElement).flatMap((child) => {
    if (child.name === 'opus') return filesOf(child)
    const href = child.name === 'score' ? child.attrs['xlink:href'] : undefined
    return href === undefined ? [] : [filePath(href)]
  })

export function readOpus(text: string): Opus | null {
  if (!/<opus[\s>]/.test(text)) return null
  let root: XmlElement
  try {
    root = parseXml(text)
  } catch (error) {
    if (error instanceof XmlError) return null
    throw error
  }
  if (root.name !== 'opus' || childrenOf(root, 'score-partwise').length > 0) return null
  const title = textAt(root, 'title')?.trim()
  return { ...(title ? { title } : {}), files: filesOf(root) }
}
