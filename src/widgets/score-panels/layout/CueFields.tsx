import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Player } from '@/entities/piece'
import { playerStaves } from '@/entities/piece'
import { barNumber, chosenBars, restsInSomeBar, useEditorState } from '@/features/edit-score'
import { isSingleStaff, type Cue, type SingleStaff } from '@piano/music/notation'
import { Row, Button } from '@piano/ui'
import { useLayoutEdit } from './layout-edit'
import { SectionRows } from './LayoutSection'

const ownStaff = (player: Player): SingleStaff | undefined => {
  const [only, more] = playerStaves(player)
  return only !== undefined && more === undefined && isSingleStaff(only) ? only : undefined
}

export function CueFields({ player }: { player: Player }) {
  const { t } = useTranslation('editor')
  const { draft, format, everyPlayer, nameOf, change } = useLayoutEdit()
  const cues = format?.cues ?? []
  const first = useEditorState((state) => chosenBars(state).from)
  const last = useEditorState((state) => chosenBars(state).to)
  const staff = ownStaff(player)
  const others = everyPlayer.flatMap((each) => {
    const from = each.id === player.id ? undefined : ownStaff(each)
    return from ? [{ from, name: nameOf(each.id) }] : []
  })
  if (!staff || others.length === 0)
    return <p className="text-muted-foreground">{t('layout.cues.none')}</p>
  const rests = restsInSomeBar(draft, staff, { from: first, to: last })
  const barsOf = (cue: Pick<Cue, 'first' | 'last'>) =>
    cue.first === cue.last
      ? t('layout.cues.bar', { bar: barNumber(draft, cue.first) })
      : t('layout.cues.bars', {
          first: barNumber(draft, cue.first),
          last: barNumber(draft, cue.last),
        })
  const offered = others.filter(
    ({ from }) => !cues.some((cue) => cue.from === from && cue.first <= first && cue.last >= last),
  )
  const add = (from: SingleStaff) => {
    const kept = cues.filter((cue) => cue.last < first || cue.first > last)
    change({
      cues: [...kept, { staff, from, first, last }].toSorted((a, b) => a.first - b.first),
    })
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {t(rests ? 'layout.cues.hint' : 'layout.cues.sounds', { bars: barsOf({ first, last }) })}
      </p>
      <SectionRows>
        {cues.map((cue) => {
          const name = others.find((other) => other.from === cue.from)?.name ?? ''
          return (
            <Row
              as="static"
              key={`${cue.from}:${cue.first}`}
              title={t('layout.cues.one', { name, bars: barsOf(cue) })}
              control={
                <Button
                  tone="ghost"
                  label={t('layout.cues.remove', { name, bars: barsOf(cue) })}
                  icon={Trash2}
                  onClick={() => change({ cues: cues.filter((each) => each !== cue) })}
                />
              }
            />
          )
        })}
        {offered.map(({ from, name }) => (
          <Row
            tone="link"
            icon={Plus}
            key={from}
            title={t('layout.cues.add', { name })}
            disabled={!rests}
            onClick={() => add(from)}
          />
        ))}
      </SectionRows>
    </div>
  )
}
