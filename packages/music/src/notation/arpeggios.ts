const ARPEGGIO =
  /^<arpeg xml:id="([^"]+)" staff="(\d+)" plist="#([^"]+)"((?: order="\w+")?(?: type="[\w-]+")?)\/>$/
const TICK = /^[a-z]-[^-]+-(\d+)-/

interface Arpeggio {
  readonly at: number
  readonly id: string
  readonly staff: number
  readonly plist: string
  readonly order: string
  readonly tick: string
}

function arpeggioOf(control: string, at: number): Arpeggio | null {
  const read = ARPEGGIO.exec(control)
  const [, id = '', staff = '', plist = '', order = ''] = read ?? []
  const tick = TICK.exec(plist)?.[1]
  return read && tick !== undefined ? { at, id, staff: Number(staff), plist, order, tick } : null
}

export function joinArpeggios(controls: readonly string[]): string[] {
  const arpeggios = controls.flatMap((control, at) => arpeggioOf(control, at) ?? [])
  const joined = new Map<number, string>()
  const dropped = new Set<number>()
  const runs = new Map<string, Arpeggio[]>()
  for (const each of arpeggios) {
    const key = `${each.tick}${each.order}`
    runs.set(key, [...(runs.get(key) ?? []), each])
  }
  for (const run of runs.values()) {
    const sorted = run.toSorted((a, b) => a.staff - b.staff)
    let first = sorted[0]
    let plists: string[] = first ? [first.plist] : []
    const close = () => {
      if (first && plists.length > 1)
        joined.set(
          first.at,
          `<arpeg xml:id="${first.id}" staff="${first.staff}" plist="${plists.map((each) => `#${each}`).join(' ')}"${first.order}/>`,
        )
    }
    sorted.slice(1).forEach((each, place) => {
      const before = sorted[place]
      if (first && before && each.staff === before.staff + 1) {
        plists = [...plists, each.plist]
        dropped.add(each.at)
        return
      }
      close()
      first = each
      plists = [each.plist]
    })
    close()
  }
  return controls.flatMap((control, at) => (dropped.has(at) ? [] : [joined.get(at) ?? control]))
}
