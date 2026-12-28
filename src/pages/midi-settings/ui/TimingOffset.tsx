import { TriangleAlert } from 'lucide-react'
import { useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setLatency, useMidiDevices } from '@/features/playback'
import { CALIBRATION_TAPS, COMPUTER_KEYBOARD } from '@/shared/lib'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { InfoTip, Row, say, Sheet, SheetContent } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@piano/ui/primitives/dialog'
import { useCalibration } from '../model/use-calibration'

const DOTS = Array.from({ length: CALIBRATION_TAPS }, (_, index) => index)

const SAVE_OFF = 'disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100'

function useKeyboardName() {
  const { t } = useTranslation('common')
  return (device: string) =>
    device === COMPUTER_KEYBOARD ? t('midiSettings.timing.computer') : device
}

const signed = (ms: number) => (ms < 0 ? `−${-ms}` : String(ms))

function useMs() {
  const { t } = useTranslation('common')
  return (ms: number) => t('midiSettings.timing.ms', { ms: signed(ms) })
}

function Calibrator({
  current,
  laptop,
  card,
  onDone,
}: {
  current: string
  laptop: boolean
  card: RefObject<HTMLDivElement | null>
  onDone: () => void
}) {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const name = useKeyboardName()
  const ms = useMs()
  const calibrating = useCalibration()
  const { result, taps } = calibrating
  const device = calibrating.device ?? current
  const save = () => {
    if (!result) return
    setLatency(store, device, result.offset)
    say(t('midiSettings.timing.saved'))
    onDone()
  }
  const retry = t('midiSettings.timing.retry')
  const saveLabel = t('midiSettings.timing.save')
  return (
    <>
      <div
        ref={card}
        role="status"
        tabIndex={-1}
        className="card flex flex-col items-center gap-3 px-4 py-6 text-center outline-none"
      >
        <span className="text-footnote text-muted-foreground">{name(device)}</span>
        {result ? (
          <>
            <span className="text-4xl/10 font-bold tabular-nums">{ms(result.offset)}</span>
            <span className="text-subhead text-pretty text-muted-foreground tabular-nums">
              {t('midiSettings.timing.range', {
                low: signed(result.low),
                high: signed(result.high),
              })}
            </span>
          </>
        ) : (
          <>
            <span aria-hidden className="flex gap-2">
              {DOTS.map((dot) => (
                <span
                  key={dot}
                  className={cn('size-3 rounded-full', dot < taps ? 'bg-foreground' : 'bg-border')}
                />
              ))}
            </span>
            <span className="text-lg font-semibold text-balance">
              {taps === 0 ? t('midiSettings.timing.start') : t('midiSettings.timing.keep')}
            </span>
            <span className="text-subhead text-muted-foreground tabular-nums">
              {t('midiSettings.timing.count', { count: taps, total: CALIBRATION_TAPS })}
            </span>
          </>
        )}
      </div>
      {result?.wide ? (
        <p className="flex items-start gap-3 px-1 text-subhead/[1.45] text-pretty">
          <TriangleAlert aria-hidden className="size-5 shrink-0 text-loop" />
          {t('midiSettings.timing.wide')}
        </p>
      ) : null}
      {laptop ? (
        <div className="mt-1 flex gap-2 *:h-11 *:rounded-control *:px-4.5 *:text-subhead *:font-semibold">
          <Button variant="ghost" onClick={calibrating.retry}>
            {retry}
          </Button>
          <DialogClose render={<Button variant="ghost" className="ms-auto" />}>
            {t('confirm.cancel')}
          </DialogClose>
          <Button disabled={!result} className={SAVE_OFF} onClick={save}>
            {saveLabel}
          </Button>
        </div>
      ) : (
        <div className="flex gap-2 *:min-w-0 *:flex-1">
          <Button variant="quiet" size="lg" onClick={calibrating.retry}>
            {retry}
          </Button>
          <Button size="lg" disabled={!result} className={SAVE_OFF} onClick={save}>
            {saveLabel}
          </Button>
        </div>
      )}
    </>
  )
}

export function TimingOffset() {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  const latency = useSettings((state) => selectMidi(state).latency)
  const chosen = useSettings((state) => selectMidi(state).device)
  const keyboards = useMidiDevices().filter((device) => device.input)
  const current =
    keyboards.find((device) => device.name === chosen)?.name ??
    keyboards[0]?.name ??
    COMPUTER_KEYBOARD
  const ms = useMs()
  const [open, setOpen] = useState(false)
  const card = useRef<HTMLDivElement>(null)
  const offset = latency[current]
  const title = t('midiSettings.timing.label')
  const body = (
    <Calibrator current={current} laptop={laptop} card={card} onDone={() => setOpen(false)} />
  )
  return (
    <>
      <Row
        as="select"
        setting="midi.latency"
        title={title}
        controls={<InfoTip name={title}>{t('midiSettings.timing.detail')}</InfoTip>}
        value={offset === undefined ? t('midiSettings.timing.notSet') : ms(offset)}
        onClick={() => setOpen(true)}
      />
      {laptop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            initialFocus={card}
            className="flex w-100 max-w-[calc(100%-3rem)] flex-col gap-3 rounded-window bg-background p-5 text-base sm:max-w-[calc(100%-3rem)]"
          >
            <DialogTitle className="font-sans text-lg/5 font-semibold">{title}</DialogTitle>
            {open ? body : null}
          </DialogContent>
        </Dialog>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent title={title} dismiss="cancel" initialFocus={() => card.current ?? true}>
            {open ? body : null}
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}
