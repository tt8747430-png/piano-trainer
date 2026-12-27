export type RowOrder = readonly { readonly key: string; readonly rows: readonly string[] }[]

export function rowPlace(order: RowOrder, row: string): { group: number; at: number } | null {
  for (const [group, each] of order.entries()) {
    const at = each.rows.indexOf(row)
    if (at !== -1) return { group, at }
  }
  return null
}

export function withRowAt(order: RowOrder, row: string, group: number, at: number): RowOrder {
  const without = order.map((each) => ({ ...each, rows: each.rows.filter((key) => key !== row) }))
  return without.map((each, index) =>
    index === group
      ? { ...each, rows: [...each.rows.slice(0, at), row, ...each.rows.slice(at)] }
      : each,
  )
}

export function withGroupAt(order: RowOrder, group: string, to: number): RowOrder {
  const moved = order.find((each) => each.key === group)
  if (!moved) return order
  const rest = order.filter((each) => each !== moved)
  return [...rest.slice(0, to), moved, ...rest.slice(to)]
}

export const withRowRemoved = (order: RowOrder, row: string): RowOrder =>
  order.map((each) => ({ ...each, rows: each.rows.filter((key) => key !== row) }))
