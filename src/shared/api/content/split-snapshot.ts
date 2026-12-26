type Fields = Readonly<Record<string, unknown>>

const isFields = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const outline = (row: Fields, body: Fields, sections: readonly unknown[]): Fields => ({
  ...row,
  body: {
    ...body,
    sections: sections.map((section) => ({
      heading: isFields(section) ? section.heading : undefined,
      blocks: [],
    })),
  },
})

export interface SplitSnapshot {
  readonly first: readonly unknown[]
  readonly lessonTexts: readonly unknown[]
}

export function splitSnapshot(rows: readonly unknown[]): SplitSnapshot {
  const templates = rows.flatMap((row) =>
    isFields(row) && row.kind === 'template' ? [`${String(row.id)}/`] : [],
  )
  const lessonTexts: unknown[] = []
  const first = rows.map((row) => {
    if (!isFields(row) || row.kind !== 'lesson' || !isFields(row.body)) return row
    const { sections } = row.body
    if (!Array.isArray(sections)) return row
    if (templates.some((template) => String(row.id).startsWith(template))) return row
    lessonTexts.push(row)
    return outline(row, row.body, sections)
  })
  return { first, lessonTexts }
}
