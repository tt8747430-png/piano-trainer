import { Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Player } from '@/entities/piece'
import { playerStaves } from '@/entities/piece'
import { chosenBars, useEditorState } from '@/features/edit-score'
import { isSingleStaff, type Cue, type SingleStaff } from '@/shared/lib/notation'
import { Row } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'

const ownStaff = (player: Player): SingleStaff | undefined => {
  const [only, more] = playerStaves(player)
  return only !== undefined && more === undefined && isSingleStaff(only) ? only : undefined
}

export function CueFields({
  player,
  players,
  nameOf,
  cues,
  onChange,
}: {
  player: Player
  players: readonly Player[]
  nameOf: (id: string) => string
  cues: readonly Cue[]
  onChange: (cues: readonly Cue[]) => void
}) {
  const { t } = useTranslation('editor')
  const first = useEditorState((state) => chosenBars(state).from)
  const last = useEditorState((state) => chosenBars(state).to)
  const staff = ownStaff(player)
  const others = players.flatMap((each) => {
    const from = each.id === player.id ? undefined : ownStaff(each)
    return from ? [{ from, name: nameOf(each.id) }] : []
  })
  if (!staff || others.length === 0)
    return <p className="text-muted-foreground">{t('layout.cues.none')}</p>
  const barsOf = (cue: Pick<Cue, 'first' | 'last'>) =>
    cue.first === cue.last
      ? t('layout.cues.bar', { bar: cue.first + 1 })
      : t('layout.cues.bars', { first: cue.first + 1, last: cue.last + 1 })
  const add = (from: SingleStaff) => {
    const kept = cues.filter((cue) => cue.last < first || cue.first > last)
    onChange([...kept, { staff, from, first, last }].toSorted((a, b) => a.first - b.first))
  }
  return (
    <div className="flex flex-col gap-3">
      {cues.length > 0 ? (
        <ul className="flex flex-col">
          {cues.map((cue) => {
            const name = others.find((other) => other.from === cue.from)?.name ?? ''
            return (
              <li key={`${cue.from}:${cue.first}`} className="flex min-h-12 items-center gap-2">
                <span className="min-w-0 flex-1">
                  {t('layout.cues.one', { name, bars: barsOf(cue) })}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('layout.cues.remove', { name, bars: barsOf(cue) })}
                  title={t('layout.cues.remove', { name, bars: barsOf(cue) })}
                  onClick={() => onChange(cues.filter((each) => each !== cue))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            )
          })}
        </ul>
      ) : null}
      <p className="text-sm text-muted-foreground">
        {t('layout.cues.hint', { bars: barsOf({ first, last }) })}
      </p>
      <div>
        {others.map(({ from, name }) => (
          <Row key={from} title={t('layout.cues.add', { name })} onClick={() => add(from)} />
        ))}
      </div>
    </div>
  )
}
