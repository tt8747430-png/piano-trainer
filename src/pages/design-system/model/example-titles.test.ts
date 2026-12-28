import ts from 'typescript'
import { expect, it } from 'vitest'

const FILES: Readonly<Record<string, string>> = import.meta.glob(
  '/src/pages/design-system/ui/groups/*.tsx',
  { query: '?raw', import: 'default', eager: true },
)

type Tag = ts.JsxOpeningElement | ts.JsxSelfClosingElement

const isTag = (node: ts.Node): node is Tag =>
  ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)

const isMapped = (node: ts.Node): boolean =>
  (ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'map') ||
  (!ts.isSourceFile(node) && isMapped(node.parent))

function tagsIn(node: ts.Node, names: readonly string[]): Tag[] {
  const found: Tag[] = []
  node.forEachChild((child) => {
    if (isTag(child) && names.includes(child.tagName.getText())) found.push(child)
    found.push(...tagsIn(child, names))
  })
  return found
}

const titled = (tag: Tag) =>
  tag.attributes.properties.some(
    (each) => ts.isJsxAttribute(each) && each.name.getText() === 'title',
  )

it('says what every example after the first one shows', () => {
  let examples = 0
  const untitled = Object.entries(FILES).flatMap(([path, text]) => {
    const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    return tagsIn(file, ['Specimen']).flatMap((specimen) => {
      const shown = tagsIn(specimen.parent, ['Show', 'Live'])
      examples += shown.length
      return shown
        .filter((tag, index) => (index > 0 || isMapped(tag)) && !titled(tag))
        .map((tag) => `${path}:${file.getLineAndCharacterOfPosition(tag.getStart()).line + 1}`)
    })
  })
  expect(examples).toBeGreaterThan(200)
  expect(untitled).toEqual([])
})
