import { TriangleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setLatency, useMidiDevices } from '@/features/playback'
import { CALIBRATION_TAPS, COMPUTER_KEYBOARD } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { AdaptiveDialog, Button, InfoTip, Row, say } from '@piano/ui'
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
  const card = useRef<HTMLDivElement>(null)
  const calibrating = useCalibration(open)
  const { result, taps } = calibrating
  const device = calibrating.device ?? current
  const offset = latency[current]
  const title = t('midiSettings.timing.label')
  const save = () => {
    if (!result) return
    setLatency(store, device, result.offset)
    say(t('midiSettings.timing.saved'))
    setOpen(false)
  }
  return (
    <>
      <Row
        as="select"
        setting="midi.latency"
        title={title}
        controls={<InfoTip name={title}>{t('midiSettings.timing.detail')}</InfoTip>}
        value={offset === undefined ? t('midiSettings.timing.notSet') : ms(offset)}
        onClick={() => {
          calibrating.retry()
          setOpen(true)
        }}
      />
      <AdaptiveDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        initialFocus={() => card.current ?? true}
        submit={{
          label: t('midiSettings.timing.save'),
          disabled: result === null,
          onSubmit: save,
        }}
      >
        <div
          ref={card}
          role="status"
          tabIndex={-1}
          className="card flex flex-col items-center gap-3 px-4 py-6 text-center outline-none"
        >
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
              <span className="text-lg font-semibold text-balance">
                {taps === 0 ? t('midiSettings.timing.start') : t('midiSettings.timing.keep')}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {t('midiSettings.timing.count', { count: taps, total: CALIBRATION_TAPS })}
              </span>
            </>
          )}
        </div>
        {result?.wide ? (
          <p className="flex items-start gap-3 px-1 text-sm/[1.45] text-pretty">
            <TriangleAlert aria-hidden className="size-5 shrink-0 text-loop" />
            {t('midiSettings.timing.wide')}
          </p>
        ) : null}
        <Button tone="quiet" className="self-center" onClick={calibrating.retry}>
          {t('midiSettings.timing.retry')}
        </Button>
      </AdaptiveDialog>
    </>
  )
}
