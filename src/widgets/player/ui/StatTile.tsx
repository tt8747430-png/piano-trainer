export function StatTile({
  figure,
  unit,
  sub,
  label,
}: {
  figure: string
  unit?: string
  sub?: string
  label: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 card p-4 small-phone:px-2 narrow-phone:px-4 narrow-phone:flex-row narrow-phone:items-baseline narrow-phone:gap-x-3 narrow-phone:py-3 large-text:flex-col large-text:items-start">
      <dt className="order-3 pt-1.5 text-footnote narrow-phone:order-1 narrow-phone:me-auto narrow-phone:pt-0 leading-natural font-semibold text-muted-foreground">
        {label}
      </dt>
      <dd className="order-1 flex flex-wrap narrow-phone:order-3 narrow-phone:shrink-0 narrow-phone:flex-nowrap large-text:order-2 large-text:flex-wrap items-baseline gap-x-1 text-long-title leading-natural font-bold tracking-title tabular-nums">
        <span className="whitespace-nowrap">{figure}</span>
        {unit ? (
          <span className="text-subhead font-semibold tracking-normal whitespace-nowrap text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </dd>
      {sub ? (
        <dd className="order-2 text-footnote large-text:order-3 leading-natural text-muted-foreground tabular-nums">
          {sub}
        </dd>
      ) : null}
    </div>
  )
}
