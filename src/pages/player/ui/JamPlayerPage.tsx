import { useLocation, useSearch } from '@tanstack/react-router'
import { Gauge, SlidersVertical, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { chordOfKeys, isRight, jamPool, useJam, type JamBar, type JamChord } from '@/features/jam'
import { PinnedKeyboard, useHeldKeys } from '@/features/playback'
import { recordPlayedRun, useAnswerRecord } from '@/features/progress'
import { useKeyName } from '@/shared/i18n'
import { LAPTOP, useMediaQuery, useSetSearch, useUp } from '@/shared/lib'
import {
  chordSkill,
  midi,
  pitchClass,
  spellChord,
  type KeyRange,
  type Midi,
} from '@/shared/lib/music'
import {
  FloatingPiece,
  FloatingPlayPiece,
  type KeyMark,
  nameMark,
  ProgressBar,
  RoundButton,
  ScreenHeader,
  Sheet,
  SheetContent,
  Toolbar,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { jamSetupOf, type JamSearch } from '../model/jam-search'
import { jamRun } from '../model/jam-run'
import { playedKey } from '../model/run-music'
import { JamCard } from './JamCard'
import { JamResults } from './JamResults'
import { JamFields } from './JamSetup'
import { JamTiles } from './JamTiles'

const PHONE_KEYS: KeyRange = { from: midi(53), to: midi(79) }
const LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }
const PHONE_KEYS_PX = 112
const LAPTOP_KEYS_PX = 170
const PHONE_TRAIL = 4
const LAPTOP_TRAIL = 8

export function JamPlayerPage() {
  const { t } = useTranslation(['player', 'music', 'common'])
  const search = useSearch({ from: '/shell/play/jam' })
  const setSearch = useSetSearch<JamSearch>()
  const close = useUp()
  const keyName = useKeyName()
  const laptop = useMediaQuery(LAPTOP)
  const location = useLocation()
  const store = useProgressStoreApi()
  const record = useAnswerRecord()
  const setup = useMemo(() => jamSetupOf(search), [search])
  const title = t('player:jam.title', { key: keyName(setup.key) })
  const answered = (bar: JamBar) => {
    const chord = bar.asked ?? bar.played
    record.answered(
      chord ? { skill: chordSkill(chord.quality), correct: isRight(bar.mark) } : null,
      new Date(),
    )
  }
  const jam = useJam(setup, answered)
  const [setupOpen, setSetupOpen] = useState(true)
  const [shown, setShown] = useState<'run' | 'results'>('run')
  const runKey = playedKey(location.pathname, location.searchStr)
  const [before, setBefore] = useState<{ readonly best: number; readonly runs: number } | null>(
    null,
  )
  const kept = useRef(false)
  useEffect(() => {
    if (jam.phase !== 'done' || kept.current) return
    kept.current = true
    const was = store.getState().trainers[runKey]
    setBefore({ best: was?.best ?? 0, runs: was?.runs ?? 0 })
    recordPlayedRun(store, runKey, jamRun(jam.bars, setup, title, location.href), new Date())
    setShown('results')
  }, [jam.phase, jam.bars, setup, title, location.href, runKey, store])
  const held = useHeldKeys()
  const pool = useMemo(() => jamPool(setup.key, setup.families), [setup])
  const marks = useMemo(() => heldMarks(held, pool), [held, pool])
  const playing = jam.phase === 'playing'
  const start = () => {
    kept.current = false
    setSetupOpen(false)
    setShown('run')
    jam.start()
  }
  const change = (patch: Partial<JamSearch>) => {
    if (playing) jam.stop()
    setSearch(patch)
  }
  if (shown === 'results' && before !== null)
    return (
      <div className="flex min-h-screen-free flex-col px-4 lg:px-14">
        <JamResults
          title={title}
          setup={setup}
          bars={jam.bars}
          best={before.runs > 0 ? before.best : null}
          attempt={before.runs + 1}
          onRetry={start}
          done={close}
        />
      </div>
    )
  const chord = Math.min(jam.place.chord, setup.length - 1)
  const trail = jam.bars.slice(-(laptop ? LAPTOP_TRAIL : PHONE_TRAIL))
  const where = t('player:run.chord', { at: chord + 1, of: setup.length })
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader
        title={title}
        back={<RoundButton label={t('common:close')} icon={X} onClick={close} />}
      />
      <div className="flex flex-1 flex-col gap-4 px-4 pt-1 lg:items-center lg:px-14 lg:pt-2">
        <span aria-hidden className="-mb-4 flex-1" />
        <div className="flex w-full flex-col gap-4 lg:max-w-190">
          <JamCard
            setup={setup}
            prompt={jam.prompts[chord] ?? null}
            last={jam.bars.at(-1) ?? null}
            first={chord === 0}
            beat={playing ? jam.place.beat : 0}
          />
          <JamTiles bars={trail} columns={laptop ? LAPTOP_TRAIL : PHONE_TRAIL} />
          <div className="flex items-center gap-3">
            <ProgressBar
              done={jam.bars.length}
              total={setup.length}
              label={where}
              said={where}
              className="h-2 min-h-2"
            />
            <span
              aria-hidden
              className="shrink-0 text-sm/[normal] text-muted-foreground tabular-nums"
            >
              {where}
            </span>
          </div>
        </div>
        <span aria-hidden className="flex-[1.4]" />
      </div>
      <PinnedKeyboard
        shown={{ keys: [...held], marks }}
        range={laptop ? LAPTOP_KEYS : PHONE_KEYS}
        sized={laptop ? LAPTOP_KEYS_PX : PHONE_KEYS_PX}
        screen="playing"
        onKeyPress={(key) => jam.press(key, null)}
        className="lg:shadow-[0_-1px_0_var(--color-hairline)]"
      />
      <Toolbar
        label={t('player:run.transport')}
        className="pointer-events-none fixed inset-x-3 bottom-[calc(var(--nav-bar)+var(--docked,0px)+0.75rem)] z-20 flex items-center justify-center gap-3 *:pointer-events-auto print:hidden lg:right-0 lg:left-sidebar lg:bottom-[calc(var(--nav-bar)+var(--docked,0px)+1rem)] lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0"
      >
        <FloatingPiece
          label={t('player:setup')}
          caption={t('player:setup')}
          onClick={() => setSetupOpen(true)}
        >
          <SlidersVertical aria-hidden />
        </FloatingPiece>
        <FloatingPlayPiece
          label={t('player:run.play')}
          playing={playing}
          onClick={() => (playing ? jam.stop() : start())}
        />
        <FloatingPiece
          label={t('player:run.tempo')}
          caption={t('music:bpm', { tempo: setup.tempo })}
          onClick={() => setSetupOpen(true)}
        >
          <Gauge aria-hidden />
        </FloatingPiece>
      </Toolbar>
      <Sheet hung="header" open={setupOpen} onOpenChange={setSetupOpen}>
        <SheetContent title={t('player:setup')} rising dismiss="close">
          <div className="flex flex-col gap-6">
            <JamFields setup={setup} onChange={change} />
            {laptop ? null : (
              <Button size="lg" className="-mt-2 h-13 w-full text-lg" onClick={start}>
                {t('player:run.start')}
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function heldMarks(held: ReadonlySet<Midi>, pool: readonly JamChord[]): ReadonlyMap<Midi, KeyMark> {
  const keys = [...held]
  const chord = chordOfKeys(pool, keys)
  if (!chord) return new Map()
  const tones = spellChord(chord.root, chord.quality)
  return new Map(
    keys.flatMap((key) => {
      const tone = tones.find((each) => each.pitchClass === pitchClass(key))
      return tone ? [[key, nameMark(tone)] as const] : []
    }),
  )
}
