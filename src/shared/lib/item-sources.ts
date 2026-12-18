export interface Identified {
  readonly id: string
}

export type Readiness = { readonly ok: true } | { readonly ok: false; readonly reason: string }

const READY: Readiness = { ok: true }

export interface ItemSource<Item extends Identified, Editing, Making = never> {
  readonly items: () => readonly Item[]
  readonly subscribe: (listener: () => void) => () => void
  readonly editing?: Editing
  readonly making?: Making
  readonly ready?: (id: string) => Promise<Readiness>
  readonly holds?: (id: string) => boolean
}

export interface ItemRepository<Item extends Identified, Editing, Making = never> {
  readonly items: () => readonly Item[]
  readonly item: (id: string) => Item | undefined
  readonly subscribe: (listener: () => void) => () => void
  readonly editing: (id: string) => Editing | undefined
  readonly making: Making | undefined
  readonly ready: (id: string) => Promise<Readiness>
  readonly missing: (id: string) => boolean
}

export const unchanging = (): (() => void) => () => undefined

interface Read<Item> {
  readonly from: readonly (readonly Item[])[]
  readonly items: readonly Item[]
  readonly index: ReadonlyMap<string, { readonly item: Item; readonly at: number }>
}

export function composeSources<Item extends Identified, Editing, Making = never>(
  sources: readonly ItemSource<Item, Editing, Making>[],
): ItemRepository<Item, Editing, Making> {
  let read: Read<Item> | undefined
  const current = (): Read<Item> => {
    const from = sources.map((source) => source.items())
    if (read && from.every((items, at) => items === read?.from[at])) return read
    const index = new Map<string, { item: Item; at: number }>()
    from.forEach((items, at) => {
      for (const item of items) if (!index.has(item.id)) index.set(item.id, { item, at })
    })
    read = { from, items: [...index.values()].map((each) => each.item), index }
    return read
  }
  const sourceOf = (id: string) => {
    const held = current().index.get(id)
    return held ? sources[held.at] : undefined
  }
  return {
    items: () => current().items,
    item: (id) => current().index.get(id)?.item,
    editing: (id) => sourceOf(id)?.editing,
    ready: async (id) => (await sourceOf(id)?.ready?.(id)) ?? READY,
    missing: (id) =>
      current().index.get(id) === undefined &&
      sources.some((source) => source.holds?.(id) === true),
    subscribe: (listener) => {
      const stops = sources.map((source) => source.subscribe(listener))
      return () => stops.forEach((stop) => stop())
    },
    making: sources.find((source) => source.making !== undefined)?.making,
  }
}
