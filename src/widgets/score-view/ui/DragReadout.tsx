export function DragReadout({ left, top, place }: { left: number; top: number; place: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute z-40 -translate-y-full rounded-control bg-foreground px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background"
      style={{ left, top }}
    >
      {place}
    </span>
  )
}
