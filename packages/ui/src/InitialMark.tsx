const initial = (name: string) => (Array.from(name)[0] ?? '?').toLocaleUpperCase()

export function InitialMark({ name, size }: { name: string; size: 'stack' | 'row' }) {
  return (
    <span
      aria-hidden
      className={
        size === 'stack'
          ? '-me-1.5 grid size-8 shrink-0 place-items-center rounded-pill bg-paint-sand text-sm ring-2 ring-card'
          : 'grid size-9 shrink-0 place-items-center rounded-pill bg-paint-sand text-subhead'
      }
    >
      {initial(name)}
    </span>
  )
}
