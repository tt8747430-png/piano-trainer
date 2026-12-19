import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { HANDS } from '@/shared/lib/schedule'
import { handsOf, quantise, type QuantiseChoice, type Take } from '@/entities/take'
import { barNumber, draftPickup, overdubVoice, type TakeInto } from '@/features/edit-score'
import { barAt } from '@/entities/piece'
import { MIDDLE_C, type Midi } from '@/shared/lib/music'
import { notate, singleStaff } from '@/shared/lib/notation'
import { Picker, Group, Labelled, Row, sayUndo, Choice } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { ScoreView } from '@/shared/ui/score'
import { TakeRoll, useLayerName } from '@/widgets/score-view'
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
  const { store, takes, actions } = useScoreEditorContext()
  const key = useEditorState((state) => state.draft.key)
  const pickup = useEditorState((state) => draftPickup(state.draft))
  const fromBar = useEditorState((state) =>
    barNumber(state.draft, barAt(state.draft, state.caret).index),
  )
  const staves = useStaffHeads()
  const leadSheet = useEditorState((state) => state.draft.leadSheet)
  const layerName = useLayerName(staves)
  const play = useTakePlay()
  const grids = useMemo(() => reviewGrids(take.meter), [take.meter])
  const [chosen, setChosen] = useState(EIGHTH)
  const grid = grids.find((each) => gridKey(each) === chosen) ?? grids[0]
  const [played, setPlayed] = useState(true)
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
  const notes = useMemo(
    () => (grid ? quantise(take, grid, notateChoice) : []),
    [take, grid, notateChoice],
  )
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
          onPlayFrom={(bar) => play.playFrom(take, bar)}
          quantised={handed}
          played={played}
          split={piano && !automatic ? { key: split, onChange: setSplit } : undefined}
        />
      </section>
      <Labelled label={t('review.quantize')}>
        <Choice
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
      <Group>
        {NOTATE_SWITCHES.map((each) => (
          <Row
            key={each}
            as="switch"
            title={t(`review.${each}`)}
            checked={notateChoice[each]}
            onCheckedChange={(on) => setNotateChoice((was) => ({ ...was, [each]: on }))}
          />
        ))}
        <Row
          as="switch"
          title={t('review.hidePlayed')}
          checked={!played}
          onCheckedChange={(on) => setPlayed(!on)}
        />
        <Row
          as="switch"
          title={t('review.automatic')}
          checked={automatic}
          onCheckedChange={setAutomatic}
        />
        <Row
          as="switch"
          title={t('review.overdub')}
          checked={overdub}
          onCheckedChange={setOverdub}
        />
        {intoOptions.length > 1 ? (
          <div className="flex min-h-14 items-center gap-3 py-1.5 ps-4 pe-2">
            <span className="flex-1">{t('recorder.into.label')}</span>
            <Picker
              look="bare"
              label={t('recorder.into.label')}
              value={into}
              options={intoOptions}
              onChange={setInto}
            />
          </div>
        ) : null}
      </Group>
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
            const { draft: before, voice } = store.getState()
            const written = takes.write(take, {
              into,
              split: handSplit,
              grid,
              notate: notateChoice,
              overdub,
            })
            if (!written) return
            const { draft } = store.getState()
            const from = barNumber(draft, written.first)
            const to = barNumber(draft, written.last)
            const said = {
              count: from === to ? 1 : 2,
              bars: from === to ? `${from}` : `${from}–${to}`,
              voice: overdubVoice(voice),
            }
            sayUndo(t(overdub ? 'review.writtenVoice' : 'review.written', said), () => {
              const { past } = store.getState()
              const at = past.findLastIndex((snapshot) => snapshot.draft === before)
              if (at >= 0) actions.dispatch({ type: 'undoTo', steps: past.length - at })
            })
          }}
        >
          {t('review.save')}
        </Button>
      </div>
    </div>
  )
}
