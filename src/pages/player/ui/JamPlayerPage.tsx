import { type KeyMark, nameMark } from '@piano/ui/music'
import { useLocation, useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { chordOfKeys, isRight, jamPool, useJam, type JamBar, type JamChord } from '@/features/jam'
import { Piano, useHeldKeys } from '@/features/playback'
import { recordPlayedRun, useAnswerRecord } from '@/features/progress'
import { LAPTOP, useMediaQuery, WIDE, useUp, useKeyName } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { chordSkill, pitchClass, spellChord, type Midi } from '@piano/music'
import { useShortcuts } from '@piano/ui/lib'
import { ScreenHeader } from '@piano/ui'
import { PLAYER_KEYS } from '@/widgets/player'
import { jamSetupOf, type JamSearch } from '../model/jam-search'
import { jamRun } from '../model/jam-run'
import { playedKey } from '../model/run-music'
import { useRunKeys } from '../model/use-run-keys'
import { JamCard } from './JamCard'
import { JamResults } from './JamResults'
import { JamFields } from './JamSetup'
import { JamTiles } from './JamTiles'
import { RunStatus } from './RunStatus'
import { RunControls } from './RunControls'

const PHONE_TRAIL = 4
const LAPTOP_TRAIL = 8

export function JamPlayerPage() {
  const { t } = useTranslation(['player', 'music', 'common'])
  const search = useSearch({ from: '/shell/play/jam' })
  const setSearch = useSetSearch<JamSearch>()
  const close = useUp()
  const keyName = useKeyName()
  const laptop = useMediaQuery(LAPTOP)
  const { range, keysPx } = useRunKeys()
  const wide = useMediaQuery(WIDE)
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
  const [setupOpen, setSetupOpen] = useState(wide || !laptop)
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
    if (!wide) setSetupOpen(false)
    setShown('run')
    jam.start()
  }
  const toggle = () => (playing ? jam.stop() : start())
  useShortcuts(
    t('player:shortcuts.group'),
    [
      { label: t('player:shortcuts.playStop'), combo: PLAYER_KEYS.play, run: toggle },
      { label: t('common:close'), combo: PLAYER_KEYS.close, run: close },
    ],
    { enabled: shown === 'run' },
  )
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
      <ScreenHeader title={title} back={{ close: true, onClick: close }} />
      <RunStatus place={{ done: jam.bars.length, of: setup.length }} where={where} />
      <div className="flex flex-1 flex-col gap-4 px-4 pt-1 landscape-phone:gap-0 landscape-phone:pt-0 lg:items-center lg:px-14 lg:pt-2">
        <span aria-hidden className="-mb-4 flex-1 landscape-phone:mb-0" />
        <div className="flex w-full flex-col gap-4 landscape-phone:grid landscape-phone:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] low-phone:grid-cols-2 landscape-phone:items-center landscape-phone:gap-x-3 landscape-phone:gap-y-2 lg:max-w-190">
          <JamCard
            setup={setup}
            prompt={jam.prompts[chord] ?? null}
            last={jam.bars.at(-1) ?? null}
            first={chord === 0}
            beat={playing ? jam.place.beat : 0}
          />
          <JamTiles bars={trail} columns={laptop ? LAPTOP_TRAIL : PHONE_TRAIL} />
        </div>
        <span aria-hidden className="flex-[1.4]" />
      </div>
      <Piano
        place="dock"
        keys={[...held]}
        marks={marks}
        range={range}
        height={keysPx}
        onKeyPress={(key) => jam.press(key, null)}
        typing="keys"
        className="lg:line-t"
      />
      <RunControls
        playing={playing}
        tempo={setup.tempo}
        onStart={start}
        onStop={jam.stop}
        setupOpen={setupOpen}
        onSetupOpen={setSetupOpen}
      >
        <JamFields setup={setup} onChange={change} />
      </RunControls>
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
