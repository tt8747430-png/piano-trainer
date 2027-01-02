import { NoteRoll, ScoreView, takeRoll } from '@piano/ui/music'
import { useServices } from '@/shared/lib/services'
import { Check, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { handsOf, quantise, type QuantiseChoice, type Take } from '@/entities/take'
import {
  barNumber,
  overdubVoice,
  type TakeInto,
  useLayerName,
  useEditorState,
  useEditorStore,
  useScoreEditorContext,
  TAKES_PAGE,
  useStaffHeads,
  useUndoableEdit,
} from '@/features/edit-score'
import { barAt, keyAt } from '@/entities/piece'
import { MIDDLE_C, type Midi, HANDS } from '@piano/music'
import { notate, singleStaff } from '@piano/music/notation'
import { Picker, Group, Row, sayUndo, Choice, Button, Toolbar } from '@piano/ui'
import { gridKey, reviewGrids, reviewMusic } from './review'
import { useTakePlay } from './use-take-play'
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
  const { audio } = useServices()
  const store = useEditorStore()
  const { takes } = useScoreEditorContext()
  const undoable = useUndoableEdit()
  const key = useEditorState((state) => keyAt(state.draft, state.caret))
  const draft = useEditorState((state) => state.draft)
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
  const saveTitle = t('recorder.writeFrom', { n: fromBar })
  const discard = () => {
    const undo = takes.remove(take.id)
    takes.show(TAKES_PAGE)
    sayUndo(t('recorder.deleted'), undo)
  }
  const save = () => {
    if (!grid) return
    const { voice } = store.getState()
    undoable(
      () => takes.write(take, { into, split: handSplit, grid, notate: notateChoice, overdub }),
      (written) => {
        if (!written) return ''
        const edited = store.getState().draft
        const from = barNumber(edited, written.first)
        const to = barNumber(edited, written.last)
        return t(overdub ? 'review.writtenVoice' : 'review.written', {
          count: from === to ? 1 : 2,
          bars: from === to ? `${from}` : `${from}–${to}`,
          voice: overdubVoice(voice),
        })
      },
    )
  }
  return (
    <div className="flex flex-col gap-4 pt-2">
      <TakeName take={take} />
      <section aria-label={t('review.result')} className="flex flex-col gap-2">
        <div className="card max-w-full overflow-clip">
          <div className="scroll-edges-x overflow-x-auto overscroll-x-contain rounded-card p-2 scrollbar-none focus-visible:-outline-offset-3">
            <ScoreView
              score={score}
              scale={SCALE}
              staves={piano ? ['treble', 'bass'] : undefined}
            />
          </div>
        </div>
        <div className="card p-3">
          <NoteRoll
            roll={takeRoll(take, { quantised: handed, played, split })}
            barNumber={(index) => barNumber(draft, index)}
            playback={{
              playing: play.playing,
              now: () => audio.now(),
              onPlayFrom: (bar) => play.playFrom(take, bar),
            }}
            split={piano && !automatic ? { key: split, onChange: setSplit } : undefined}
            className="h-40"
          />
        </div>
      </section>
      <Choice
        field
        label={t('review.quantize')}
        value={chosen}
        options={grids.map((each) => ({
          value: gridKey(each),
          label: gridName(gridKey(each)),
          title: gridName(gridKey(each)),
        }))}
        onChange={setChosen}
      />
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
          <Row
            as="static"
            title={t('recorder.into.label')}
            control={
              <Picker
                look="quiet"
                className="max-w-full"
                label={t('recorder.into.label')}
                value={into}
                options={intoOptions}
                onChange={setInto}
              />
            }
          />
        ) : null}
      </Group>
      <Toolbar at="page" label={t('review.title')}>
        <Button icon={Trash2} onClick={discard}>
          {t('review.discard')}
        </Button>
        <Button tone="primary" icon={Check} title={saveTitle} onClick={save}>
          {t('review.save')}
        </Button>
      </Toolbar>
    </div>
  )
}
