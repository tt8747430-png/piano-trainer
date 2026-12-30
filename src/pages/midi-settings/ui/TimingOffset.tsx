import { TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setLatency, useMidiDevices } from '@/features/playback'
import { CALIBRATION_TAPS, COMPUTER_KEYBOARD } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { Dialog, Button, Row, say, sayUndo } from '@piano/ui'
import { useCalibration } from '../model/use-calibration'

const DOTS = Array.from({ length: CALIBRATION_TAPS }, (_, index) => index)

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

export function TimingOffset() {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const latency = useSettings((state) => selectMidi(state).latency)
  const chosen = useSettings((state) => selectMidi(state).device)
  const keyboards = useMidiDevices().filter((device) => device.input)
  const current =
    keyboards.find((device) => device.name === chosen)?.name ??
    keyboards[0]?.name ??
    COMPUTER_KEYBOARD
  const ms = useMs()
  const name = useKeyboardName()
  const [open, setOpen] = useState(false)
  const calibrating = useCalibration(open)
  const { result, taps } = calibrating
  const device = calibrating.device ?? current
  const offset = latency[current]
  const title = t('midiSettings.timing.label')
  const asked = taps === 0 ? t('midiSettings.timing.start') : t('midiSettings.timing.keep')
  const untouched = taps === 0 && result === null
  const save = () => {
    if (!result) return
    setLatency(store, device, result.offset)
    say(t('midiSettings.timing.saved'))
    setOpen(false)
  }
  const saved = latency[device]
  const remove = (from: number) => {
    setLatency(store, device, null)
    sayUndo(t('midiSettings.timing.removed'), () => setLatency(store, device, from))
    setOpen(false)
  }
  return (
    <>
      <Row
        as="select"
        setting="midi.latency"
        title={title}
        info={t('midiSettings.timing.detail')}
        value={offset === undefined ? t('midiSettings.timing.notSet') : ms(offset)}
        onClick={() => {
          calibrating.retry()
          setOpen(true)
        }}
      />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        submit={{
          label: t('midiSettings.timing.save'),
          reason: result ? undefined : asked,
          onSubmit: save,
        }}
      >
        <div role="status" className="card flex flex-col items-center gap-3 px-4 py-6 text-center">
          <span className="text-sm text-muted-foreground">{name(device)}</span>
          {result ? (
            <>
              <span className="text-4xl/10 font-semibold tabular-nums">{ms(result.offset)}</span>
              <span className="text-sm text-pretty text-muted-foreground tabular-nums">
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
                    className={cn(
                      'size-3 rounded-full',
                      dot < taps ? 'bg-foreground' : 'bg-border',
                    )}
                  />
                ))}
              </span>
              <span className="text-lg font-semibold text-balance">{asked}</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {t('midiSettings.timing.count', { count: taps, total: CALIBRATION_TAPS })}
              </span>
            </>
          )}
        </div>
        {result?.wide ? (
          <p className="flex items-start gap-3 px-1 text-sm/[1.45] text-pretty">
            <TriangleAlert aria-hidden className="size-5 shrink-0 text-warning" />
            {t('midiSettings.timing.wide')}
          </p>
        ) : null}
        {untouched && saved !== undefined ? (
          <Button tone="quiet" className="self-center" onClick={() => remove(saved)}>
            {t('midiSettings.timing.remove', { ms: ms(saved) })}
          </Button>
        ) : (
          <Button
            tone="quiet"
            className={cn('self-center', untouched && 'invisible')}
            onClick={calibrating.retry}
          >
            {t('midiSettings.timing.retry')}
          </Button>
        )}
      </Dialog>
    </>
  )
}
