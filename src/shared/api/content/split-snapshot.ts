import { openingExample } from './opening-example.ts'

type Fields = Readonly<Record<string, unknown>>

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isBlock = (value: unknown): value is Fields & { readonly kind: string } =>
  isFields(value) && typeof value.kind === 'string'

const blocksOf = (section: unknown) =>
  isFields(section) && Array.isArray(section.blocks) ? section.blocks.filter(isBlock) : []

function outline(row: Fields, body: Fields, sections: readonly unknown[], keeps: boolean): Fields {
  const read = sections.map((section) => ({ section, blocks: blocksOf(section) }))
  const opening = keeps ? openingExample(read) : undefined
  return {
    ...row,
    body: {
      ...body,
      sections: read.map(({ section, blocks }) => ({
        heading: isFields(section) ? section.heading : undefined,
        blocks: blocks.filter((block) => block === opening),
      })),
    },
  }
}

export interface SplitSnapshot {
  readonly first: readonly unknown[]
  readonly lessonTexts: readonly unknown[]
}

const foldersOf = (rows: readonly unknown[], kind: string): readonly string[] =>
  rows.flatMap((row) => (isFields(row) && row.kind === kind ? [`${String(row.id)}/`] : []))

export function splitSnapshot(rows: readonly unknown[]): SplitSnapshot {
  const templates = foldersOf(rows, 'template')
  const courses = foldersOf(rows, 'course')
  const lessonTexts: unknown[] = []
  const first = rows.map((row) => {
    if (!isFields(row) || row.kind !== 'lesson' || !isFields(row.body)) return row
    const { sections } = row.body
    if (!Array.isArray(sections)) return row
    const inOneOf = (folders: readonly string[]) =>
      folders.some((folder) => String(row.id).startsWith(folder))
    if (inOneOf(templates)) return row
    lessonTexts.push(row)
    return outline(row, row.body, sections, inOneOf(courses))
  })
  return { first, lessonTexts }
}
