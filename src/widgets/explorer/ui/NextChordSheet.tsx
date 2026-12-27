import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { partsFromParams, qualityParams } from '@/shared/lib'
import { useKeyName } from '@/shared/i18n'
import { buildChord, noteFromParam, printedSymbol, writtenSymbol } from '@/shared/lib/music'
import { Choice, PickerList, Sheet, SheetContent } from '@/shared/ui'
import { chordSteps, stepOf, type ChordStep, type ChordView } from '../model/chord-view'
import { NEXT_WAYS, nextChords, staffKey, type NextChord, type NextWay } from '../model/next-chords'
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
  onPick: (step: ChordStep) => void
  onRemove: () => void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const [way, setWay] = useState<NextWay>('diatonic')
  const [all, setAll] = useState(false)
  const steps = chordSteps(view)
  const changing = editing === null ? undefined : steps[editing]
  const chosen = symbolOf(stepOf(view))
  const offered = nextChords(view, way)
  const home = staffKey(view)
  const key = keyName(home)
  const parallel = keyName({ ...home, minor: !home.minor })
  const types = useChordTypes(noteFromParam(view.root))
  const what = (each: NextChord) => each.numeral ?? t(`chords.next.moves.${each.move ?? 1}`)
  const close = (next: boolean) => {
    if (!next) setAll(false)
    onOpenChange(next)
  }
  return (
    <Sheet at={{ width: 'w-100' }} open={open} onOpenChange={close}>
      <SheetContent
        title={
          changing ? t('chords.next.change', { chord: symbolOf(changing) }) : t('chords.next.title')
        }
      >
        {all ? (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setAll(false)}
              className="-ms-2 flex min-h-11 items-center gap-1 self-start rounded-control px-2 text-base font-semibold text-link"
            >
              <ChevronLeft aria-hidden className="size-5" />
              {changing
                ? t('chords.next.change', { chord: symbolOf(changing) })
                : t('chords.next.title')}
            </button>
            <PickerList
              label={t('chords.next.all')}
              groups={types}
              chosen={() => false}
              onChoose={(quality) => {
                setAll(false)
                onPick({ root: view.root, ...qualityParams(quality), inversion: 0 })
              }}
            />
          </div>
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
            <p className="ms-1 text-sm font-semibold text-muted-foreground">
              {way === 'diatonic'
                ? t('chords.next.inKey', { key })
                : way === 'borrowed'
                  ? t('chords.next.borrowedFrom', { key: parallel })
                  : t('chords.next.from', { chord: chosen })}
            </p>
            {offered.length === 0 ? (
              <div className="flex min-h-58 landscape-phone:min-h-30 flex-col items-center justify-center gap-3 text-center">
                <p className="text-subhead text-muted-foreground">
                  {way === 'diatonic'
                    ? t('chords.next.allInKey', { key })
                    : way === 'borrowed'
                      ? t('chords.next.allBorrowed', { key: parallel })
                      : t('chords.next.allMoves')}
                </p>
                <button
                  type="button"
                  onClick={() => setWay(way === 'diatonic' ? 'chromatic' : 'diatonic')}
                  className="h-11 rounded-pill bg-muted px-4.5 text-subhead font-semibold text-foreground"
                >
                  {way === 'diatonic' ? t('chords.next.toChromatic') : t('chords.next.toDiatonic')}
                </button>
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
                    <button
                      key={symbol}
                      type="button"
                      aria-label={t(changing ? 'chords.next.changeTo' : 'chords.next.addThis', {
                        chord: symbol,
                        what: what(each),
                      })}
                      onClick={() => onPick(each.step)}
                      className="flex h-full flex-col items-center justify-center gap-0.5 card text-foreground"
                    >
                      <span
                        className={`font-display font-bold whitespace-nowrap ${way === 'diatonic' ? 'text-2xl' : 'text-xl'}`}
                      >
                        {symbol}
                      </span>
                      <span className="text-sm text-muted-foreground">{what(each)}</span>
                    </button>
                  )
                })}
              </div>
            )}
            <button
              type="button"
              onClick={() => setAll(true)}
              className="flex min-h-12 items-center justify-between gap-3 card px-4 text-base text-foreground"
            >
              {t('chords.next.all')}
              <ChevronRight aria-hidden className="size-4.5 text-muted-foreground" />
            </button>
            {changing && steps.length > 1 ? (
              <button
                type="button"
                onClick={onRemove}
                className="flex h-12 items-center gap-2.5 card px-4 text-base font-semibold text-destructive"
              >
                <Trash2 aria-hidden className="size-5" />
                {t('chords.next.remove', { chord: symbolOf(changing) })}
              </button>
            ) : null}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
