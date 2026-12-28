import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Row, Sheet, Button, Group } from '@piano/ui'

interface ListOption {
  readonly value: string
  readonly label: string
  readonly example?: string
}

interface ListGroup {
  readonly label?: string
  readonly options: readonly ListOption[]
}

export function ListSheetRow({
  label,
  groups,
  value,
  recommended,
  onChange,
}: {
  label: string
  groups: readonly ListGroup[]
  value: readonly string[]
  recommended: readonly string[]
  onChange: (value: string[]) => void
}) {
  const { t } = useTranslation('quiz')
  const summaryId = useId()
  const all = groups.flatMap((group) => group.options.map((option) => option.value))
  const chosen = new Set(value)
  const write = (next: ReadonlySet<string>) => {
    const kept = all.filter((option) => next.has(option))
    onChange(kept.length > 0 ? kept : all.slice(0, 1))
  }
  const turn = (option: string) => {
    const next = new Set(chosen)
    if (next.has(option)) next.delete(option)
    else next.add(option)
    if (next.size > 0) write(next)
  }
  const setGroup = (group: ListGroup, on: boolean) => {
    const next = new Set(chosen)
    for (const option of group.options)
      if (on) next.add(option.value)
      else next.delete(option.value)
    write(next)
  }
  const isRecommended =
    recommended.length === chosen.size && recommended.every((option) => chosen.has(option))
  return (
    <div>
      <Sheet
        laptop="popover"
        title={label}
        button={
          <Row
            as="select"
            title={label}
            value={t('choice.chosen', { count: chosen.size, total: all.length })}
          />
        }
      >
        <div className="flex flex-col gap-4">
          <section
            aria-labelledby={summaryId}
            className="flex flex-col gap-1 rounded-card bg-muted px-4 py-3"
          >
            <p id={summaryId} className="font-semibold tabular-nums">
              {t('choice.included', { count: chosen.size, total: all.length })} ·{' '}
              {isRecommended ? t('choice.recommended') : t('choice.custom')}
            </p>
            <div className="flex flex-wrap gap-x-5">
              <Button
                tone="link"
                disabled={chosen.size === all.length}
                onClick={() => write(new Set(all))}
              >
                {t('choice.selectAll')}
              </Button>
              <Button
                tone="link"
                disabled={chosen.size <= 1}
                title={chosen.size <= 1 ? t('choice.lastStays') : undefined}
                onClick={() => write(new Set())}
              >
                {t('choice.clear')}
              </Button>
              {isRecommended ? null : (
                <Button tone="link" onClick={() => write(new Set(recommended))}>
                  {t('choice.restore')}
                </Button>
              )}
            </div>
          </section>
          {groups.map((group, index) => {
            const count = group.options.filter((option) => chosen.has(option.value)).length
            const full = count === group.options.length
            const name = group.label ?? label
            return (
              <section key={group.label ?? index} aria-label={name} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3 px-1">
                  <h3 className="font-sans text-sm font-semibold text-muted-foreground tabular-nums">
                    {t('choice.groupCount', { group: name, count, total: group.options.length })}
                  </h3>
                  <Button
                    tone="link"
                    label={t(full ? 'choice.excludeGroup' : 'choice.includeGroup', {
                      group: name,
                    })}
                    onClick={() => setGroup(group, !full)}
                  >
                    {full ? t('choice.none') : t('choice.all')}
                  </Button>
                </div>
                <Group list label={name}>
                  {group.options.map((option) => {
                    const on = chosen.has(option.value)
                    return (
                      <li key={option.value}>
                        <Row
                          as="check"
                          title={option.label}
                          value={option.example}
                          checked={on}
                          onCheckedChange={() => turn(option.value)}
                        />
                      </li>
                    )
                  })}
                </Group>
              </section>
            )
          })}
        </div>
      </Sheet>
    </div>
  )
}
