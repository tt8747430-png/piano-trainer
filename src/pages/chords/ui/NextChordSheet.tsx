import { useKeyName } from '@piano/ui/lib'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isMidiConnected, useMidiChord, useMidiConnection } from '@/features/playback'
import { partsFromParams, qualityParams } from '@/shared/lib'
import {
  buildChord,
  noteFromParam,
  printedSymbol,
  writtenSymbol,
  type ChordQuality,
} from '@piano/music'
import { Button, Choice, Group, Listbox, Row, Sheet } from '@piano/ui'
import { chordSteps, stepOf, type ChordStep, type ChordView } from '../model/chord-view'
import { NEXT_WAYS, nextChords, staffKey, type NextChord, type NextWay } from '../model/next-chords'
import { playedStep } from '../model/played-step'
import { useChordTypes } from './use-chord-types'

const symbolOf = (step: ChordStep): string =>
  printedSymbol(writtenSymbol(buildChord(noteFromParam(step.root), partsFromParams(step))))

export function NextChordSheet({
  open,
  onOpenChange,
  view,
  editing,
  onPick,
  onRemove,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  view: ChordView
  editing: number | null
  onPick: (step: ChordStep, played?: 'played') => void
  onRemove: () => void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const [way, setWay] = useState<NextWay>('diatonic')
  const [all, setAll] = useState(false)
  const steps = chordSteps(view)
  const changing = editing === null ? undefined : steps[editing]
  const chosen = symbolOf(stepOf(view))
  const offered = nextChords(view, way, editing)
  const home = staffKey(view)
  const key = keyName(home)
  const parallel = keyName({ ...home, minor: !home.minor })
  const allOn = changing?.root ?? view.root
  const types = useChordTypes(noteFromParam(allOn))
  const what = (each: NextChord) => each.numeral ?? t(`chords.next.moves.${each.move ?? 1}`)
  const heading = changing
    ? t('chords.next.change', { chord: symbolOf(changing) })
    : t('chords.next.title')
  const connected = isMidiConnected(useMidiConnection().connection)
  useMidiChord((keys) => {
    const played = open ? playedStep(keys, home) : undefined
    if (!played) return
    setAll(false)
    onPick(played, 'played')
  })
  const close = (next: boolean) => {
    if (!next) setAll(false)
    onOpenChange(next)
  }
  return (
    <Sheet
      laptop="popover"
      width="w-100"
      open={open}
      onOpenChange={close}
      title={all ? t('chords.next.all') : heading}
      {...(all ? { back: { label: heading, onClick: () => setAll(false) } } : {})}
    >
      {all ? (
        <Listbox<ChordQuality>
          searched
          label={t('chords.next.all')}
          value={null}
          groups={types}
          onChange={(quality) => {
            setAll(false)
            onPick({ root: allOn, ...qualityParams(quality), inversion: 0 })
          }}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <Choice
            label={t('chords.next.title')}
            value={way}
            options={NEXT_WAYS.map((each) => ({
              value: each,
              label: t(`chords.next.ways.${each}`),
            }))}
            onChange={setWay}
          />
          <p className="ms-1 section-label">
            {way === 'diatonic'
              ? t('chords.next.inKey', { key })
              : way === 'borrowed'
                ? t('chords.next.borrowedFrom', { key: parallel })
                : t('chords.next.from', { chord: chosen })}
          </p>
          {offered.length === 0 ? (
            <div className="flex min-h-58 landscape-phone:min-h-30 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">
                {way === 'diatonic'
                  ? t('chords.next.allInKey', { key })
                  : way === 'borrowed'
                    ? t('chords.next.allBorrowed', { key: parallel })
                    : t('chords.next.allMoves')}
              </p>
              <Button
                tone="outline"
                onClick={() => setWay(way === 'diatonic' ? 'chromatic' : 'diatonic')}
              >
                {way === 'diatonic' ? t('chords.next.toChromatic') : t('chords.next.toDiatonic')}
              </Button>
            </div>
          ) : (
            <div
              role="group"
              aria-label={t('chords.next.title')}
              className="grid min-h-58 auto-rows-[4.5rem] grid-cols-2 content-start gap-2 landscape-phone:min-h-0 landscape-phone:auto-rows-[3.5rem] landscape-phone:grid-cols-4"
            >
              {offered.map((each) => {
                const symbol = symbolOf(each.step)
                return (
                  <Button
                    key={symbol}
                    tone="outline"
                    label={t(changing ? 'chords.next.changeTo' : 'chords.next.addThis', {
                      chord: symbol,
                      what: what(each),
                    })}
                    onClick={() => onPick(each.step)}
                    size="stacked"
                    className="h-full"
                  >
                    <span
                      className={`font-semibold whitespace-nowrap ${way === 'diatonic' ? 'text-2xl' : 'text-xl'}`}
                    >
                      {symbol}
                    </span>
                    <span className="text-sm font-normal text-muted-foreground">{what(each)}</span>
                  </Button>
                )
              })}
            </div>
          )}
          {connected ? (
            <p className="text-sm text-muted-foreground">{t('chordPlayer.chord.playIt')}</p>
          ) : null}
          <Group>
            <Row title={t('chords.next.all')} opens onClick={() => setAll(true)} />
            {changing && steps.length > 1 ? (
              <Row
                tone="destructive"
                icon={Trash2}
                title={t('chords.next.remove', { chord: symbolOf(changing) })}
                onClick={onRemove}
              />
            ) : null}
          </Group>
        </div>
      )}
    </Sheet>
  )
}
