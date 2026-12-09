import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { HANDS } from '@/shared/lib/schedule'
import { handsOf, quantise, type QuantiseChoice, type Take } from '@/entities/take'
import { barAt, draftPickup, type TakeInto } from '@/features/score-editor'
import { barNumber, MIDDLE_C, type Midi } from '@/shared/lib/music'
import { notate, singleStaff } from '@/shared/lib/notation'
import { Dropdown, Labelled, sayUndo, Segmented, SettingsGroup, SwitchRow } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { ScoreView } from '@/shared/ui/score'
import { TakeRoll } from '@/widgets/take-roll'
import { useLayerName } from '@/widgets/score-sheet'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { gridKey, reviewGrids, reviewMusic } from '../model/review'
import { TAKES_PAGE } from '../model/use-editor-takes'
import { useStaffHeads } from '../model/use-staff-heads'
import { useTakePlay } from '../model/use-take-play'
import { TakeName } from './TakeName'

const SCALE = 0.7
const EIGHTH = '8'

const gridName = (key: string) => `1/${key}`

const NOTATE_SWITCHES = [
  'fillGaps',
  'graces',
  'staccato',
  'tenuto',
] as const satisfies readonly (keyof QuantiseChoice)[]

export function RecordReview({ take }: { take: Take }) {
  const { t } = useTranslation('editor')
  const { takes, actions } = useScoreEditorContext()
  const key = useEditorState((state) => state.draft.key)
  const pickup = useEditorState((state) => draftPickup(state.draft))
  const fromBar = barNumber(
    useEditorState((state) => barAt(state.draft, state.caret).index),
    pickup,
  )
  const staves = useStaffHeads()
  const leadSheet = useEditorState((state) => state.draft.leadSheet)
  const layerName = useLayerName(staves)
  const play = useTakePlay(take)
  const grids = reviewGrids(take.meter)
  const [chosen, setChosen] = useState(EIGHTH)
  const grid = grids.find((each) => gridKey(each) === chosen) ?? grids[0]
  const [raw, setRaw] = useState(true)
  const [notateChoice, setNotateChoice] = useState<Required<QuantiseChoice>>({
    fillGaps: true,
    graces: true,
    staccato: true,
    tenuto: true,
  })
  const [split, setSplit] = useState<Midi>(MIDDLE_C)
  const [automatic, setAutomatic] = useState(false)
  const [overdub, setOverdub] = useState(false)
  const handSplit = automatic ? 'auto' : split
  const [into, setInto] = useState<TakeInto>(leadSheet ? singleStaff(0) : 'both')
  const notes = useMemo(() => {
    const snapped = reviewGrids(take.meter).find((each) => gridKey(each) === chosen)
    return snapped ? quantise(take, snapped, notateChoice) : []
  }, [take, chosen, notateChoice])
  const handed = useMemo(() => handsOf(notes, handSplit), [notes, handSplit])
  const score = useMemo(
    () => notate(reviewMusic(notes, { key, meter: take.meter, split: handSplit })),
    [notes, key, take.meter, handSplit],
  )
  const piano = into === 'both'
  const intoOptions = [
    ...(leadSheet
      ? []
      : HANDS.map((value) => ({
          value,
          label: value === 'both' ? t('recorder.into.both') : layerName(value),
        }))),
    ...staves.map((_, place) => ({
      value: singleStaff(place),
      label: layerName(singleStaff(place)),
    })),
  ]
  return (
    <div className="flex flex-col gap-4 pt-2">
      <TakeName take={take} />
      <section aria-label={t('review.result')} className="flex flex-col gap-2">
        <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-control border border-border bg-card p-2 scrollbar-none">
          <ScoreView
            score={score}
            scale={SCALE}
            fingers={false}
            staves={piano ? ['treble', 'bass'] : undefined}
          />
        </div>
        <TakeRoll
          take={take}
          pickup={pickup}
          playing={play.playing}
          onPlayFrom={play.playFrom}
          quantised={handed}
          raw={raw}
          split={piano && !automatic ? { key: split, onChange: setSplit } : undefined}
        />
      </section>
      <Labelled label={t('review.quantize')}>
        <Segmented
          label={t('review.quantize')}
          value={chosen}
          options={grids.map((each) => ({
            value: gridKey(each),
            label: gridName(gridKey(each)),
            title: gridName(gridKey(each)),
          }))}
          onChange={setChosen}
        />
      </Labelled>
      <SettingsGroup flush>
        {NOTATE_SWITCHES.map((each) => (
          <SwitchRow
            key={each}
            label={t(`review.${each}`)}
            checked={notateChoice[each]}
            onCheckedChange={(on) => setNotateChoice((was) => ({ ...was, [each]: on }))}
          />
        ))}
        <SwitchRow
          label={t('review.hideRaw')}
          checked={!raw}
          onCheckedChange={(on) => setRaw(!on)}
        />
        <SwitchRow
          label={t('review.automatic')}
          checked={automatic}
          onCheckedChange={setAutomatic}
        />
        <SwitchRow label={t('review.overdub')} checked={overdub} onCheckedChange={setOverdub} />
        {intoOptions.length > 1 ? (
          <div className="flex min-h-14 items-center gap-3 py-1.5 ps-4 pe-2">
            <span className="flex-1">{t('recorder.into.label')}</span>
            <Dropdown
              bare
              label={t('recorder.into.label')}
              value={into}
              options={intoOptions}
              onChange={setInto}
            />
          </div>
        ) : null}
      </SettingsGroup>
      <div className="grid grid-cols-2 gap-3">
        <Button
          size="lg"
          variant="quiet"
          onClick={() => {
            const undo = takes.remove(take.id)
            takes.show(TAKES_PAGE)
            sayUndo(t('recorder.deleted'), undo)
          }}
        >
          {t('review.discard')}
        </Button>
        <Button
          size="lg"
          title={t('recorder.writeFrom', { n: fromBar })}
          onClick={() => {
            if (!grid) return
            const written = takes.write(take, {
              into,
              split: handSplit,
              grid,
              notate: notateChoice,
              overdub,
            })
            if (!written) return
            const from = barNumber(written.first, pickup)
            const to = barNumber(written.last, pickup)
            const said = {
              count: from === to ? 1 : 2,
              bars: from === to ? `${from}` : `${from}–${to}`,
            }
            sayUndo(t(overdub ? 'review.writtenVoice' : 'review.written', said), () =>
              actions.dispatch({ type: 'undo' }),
            )
          }}
        >
          {t('review.save')}
        </Button>
      </div>
    </div>
  )
}
