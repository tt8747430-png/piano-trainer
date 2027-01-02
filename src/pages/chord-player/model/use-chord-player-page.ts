import { useLocale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BAND_TEMPO,
  TRACK_NAME_MAX,
  chordTrackOf,
  usePieces,
  usePiecesStoreApi,
  type ChordTrack,
  type SongBand,
  type TrackInHand,
} from '@/entities/piece'
import { holdTrack, markOpened, saveInHandAs, startNew, watchInHand } from '@/features/manage-items'
import { openLink, type SharedTrack } from '@/features/share'
import { useChordShare } from '@/shared/lib/chord-share'
import { lineSheet, textToSheet, type ChordSheet } from '@piano/music/arrangement'
import {
  C_MAJOR,
  keyFromParam,
  numeralChord,
  numeralsLine,
  parseNumerals,
  type Numeral,
  type ChordSize,
} from '@piano/music'
import { useBackOnline, useSetSearch } from '@/shared/lib'
import { askName, say, sayDone, sayUndo, sayWhile } from '@piano/ui'
import {
  setHistoryAside,
  useChordTrack,
  type ChordPanel,
  type ChordShow,
  type ChordPlayerRoutes,
  type ChordPlayerView,
} from '@/widgets/player'

const untransposed = (band: SongBand): SongBand => ({ ...band, transpose: 0 })

export function useChordPlayerPage() {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const view = useSearch({ from: '/full-screen/practice/chord-player' })
  const navigate = useNavigate()
  const setSearch = useSetSearch<ChordPlayerView>()
  const store = usePiecesStoreApi()
  const hand = useChordTrack(view.sheet)
  const savedSong = usePieces((state) =>
    view.sheet === undefined ? undefined : state.songs.find((each) => each.id === view.sheet),
  )
  const savedLink = usePieces((state) =>
    view.sheet === undefined ? undefined : state.chordTracks.links[view.sheet],
  )
  const saved = useMemo(
    (): SharedTrack | undefined =>
      savedSong && hand
        ? { id: savedSong.id, name: savedSong.title, online: savedLink ?? null }
        : undefined,
    [savedSong, savedLink, hand],
  )
  const [sharing, setSharing] = useState(false)
  const chordShare = useChordShare()
  const scratchName = usePieces((state) => state.chordTracks.inHand.name)
  const name = saved?.name ?? scratchName ?? t('chordPlayer.untitled')

  const openSheet = (sheet: string | undefined) =>
    void navigate({
      to: '/practice/chord-player',
      search: { sheet, panel: view.panel, keys: view.keys, show: view.show },
      replace: true,
    })

  const passUndo = useRef<() => void>(undefined)
  const replaceInHand = (replace: () => void, said: string) => {
    const { inHand } = store.getState().chordTracks
    const was = view.sheet
    replace()
    const bringHistoryBack = setHistoryAside()
    openSheet(undefined)
    sayUndo(
      said,
      () => {
        holdTrack(store, inHand)
        bringHistoryBack()
        openSheet(was)
      },
      (changed) => {
        const stop = watchInHand(store)(changed)
        passUndo.current = changed
        return () => {
          stop()
          passUndo.current = undefined
        }
      },
    )
  }
  useEffect(() => {
    if (view.sheet !== undefined) passUndo.current?.()
  }, [view.sheet])

  const hold = (held: TrackInHand) =>
    replaceInHand(
      () => void holdTrack(store, held),
      t('chordPlayer.opened', { name: held.name ?? '' }),
    )

  const inHandOf = (
    sheet: ChordSheet,
    named: string,
    from: Omit<TrackInHand, keyof ChordTrack | 'name'>,
  ): TrackInHand | null => {
    const track = chordTrackOf(sheet)
    return track ? { name: named, ...track, ...from } : null
  }
  const holdSheet = (
    sheet: ChordSheet | null,
    named: string,
    from: Omit<TrackInHand, keyof ChordTrack | 'name'>,
  ) => {
    const held = sheet ? inHandOf(sheet, named, from) : null
    if (held) hold(held)
  }

  const openLinkId = useRef<string | undefined>(undefined)
  useEffect(() => {
    openLinkId.current = view.link
    return () => {
      openLinkId.current = undefined
    }
  }, [view.link])

  const [failedLink, setFailedLink] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  const openAgain = useCallback(() => setAttempt((times) => times + 1), [])
  useBackOnline(failedLink !== undefined && failedLink === view.link, openAgain)
  const arrivedAt = useRef<string | undefined>(undefined)
  const arrive = useEffectEvent(() => {
    const asked = view.link ?? view.p
    const arriving = asked === undefined ? undefined : `${attempt}:${asked}`
    if (arriving === arrivedAt.current) return
    arrivedAt.current = arriving
    if (arriving === undefined) return
    const current = store.getState().chordTracks.inHand
    if (view.link !== undefined) {
      const linkId = view.link
      sayWhile(t('chordPlayer.online.opening'))
      void openLink(chordShare, store, linkId).then((opened) => {
        if (openLinkId.current !== linkId) return sayDone()
        if (!opened.ok) {
          setFailedLink(linkId)
          return say(t('chordPlayer.online.openFailed'), {
            label: t('common:errors.retry'),
            onClick: openAgain,
          })
        }
        if (opened.value.as === 'sheet') {
          sayDone()
          return openSheet(opened.value.id)
        }
        openSheet(undefined)
        say(t(opened.value.as === 'full' ? 'chordPlayer.save.full' : 'chordPlayer.online.notFound'))
      })
      return
    }
    const numerals = parseNumerals(view.p ?? '') ?? []
    const key = view.key === undefined ? C_MAJOR : keyFromParam(view.key)
    const sheet = lineSheet(
      numerals.map((numeral) => numeralChord(numeral, key, 'triads')),
      key,
      '4/4',
    )
    holdSheet(sheet, numeralsLine(numerals), {
      tempo: current.tempo,
      band: untransposed(current.band),
    })
  })
  useEffect(() => arrive(), [view.p, view.link, attempt])

  const found = hand !== null
  useEffect(() => {
    if (found) markOpened(store, view.sheet)
  }, [store, view.sheet, found])

  const lost = view.sheet !== undefined && !found
  const reopen = useEffectEvent(() => openSheet(undefined))
  useEffect(() => {
    if (lost) reopen()
  }, [lost])

  const routes: ChordPlayerRoutes = {
    openSheet,
    openLine(numerals: readonly Numeral[], minor: boolean, said: string, size: ChordSize) {
      if (!hand) return
      const key = { tonic: hand.sheet.key.tonic, minor }
      const sheet = lineSheet(
        numerals.map((numeral) => numeralChord(numeral, key, size)),
        key,
        hand.sheet.meter,
      )
      holdSheet(sheet, said, { tempo: hand.tempo, band: hand.band })
    },
    openChart(chart, named) {
      if (!hand) return
      holdSheet(chart.sheet, named, {
        band: untransposed(hand.band),
        tempo: Math.min(BAND_TEMPO.max, Math.max(BAND_TEMPO.min, chart.tempo ?? hand.tempo)),
      })
    },
    openSong(song) {
      if (!hand) return
      holdSheet(
        textToSheet(song.text),
        song.version ? `${song.name} · ${localText(song.version, locale)}` : song.name,
        { band: untransposed(hand.band), tempo: song.tempo },
      )
    },
  }

  const askToSave = (thenShare: boolean) =>
    askName({
      title: t('chordPlayer.save.title'),
      label: t('chordPlayer.save.name'),
      action: t(thenShare ? 'chordPlayer.save.andShare' : 'chordPlayer.save.create'),
      start: name,
      maxLength: TRACK_NAME_MAX,
      save: (named) => {
        if (!hand) return null
        const id = saveInHandAs(store, named, {
          name: named,
          ...(chordTrackOf(hand.sheet) ?? store.getState().chordTracks.inHand),
          tempo: hand.tempo,
          band: hand.band,
        })
        if (!id) return t('chordPlayer.save.full')
        openSheet(id)
        say(t('chordPlayer.save.saved', { name: named }))
        if (thenShare) setSharing(true)
        return null
      },
    })

  return {
    hand,
    name,
    sheetId: view.sheet,
    routes,
    panel: view.panel ?? ('chords' as const),
    setPanel: (panel: ChordPanel) => setSearch({ panel: panel === 'chords' ? undefined : panel }),
    keysShown: view.keys !== 'off',
    setKeysShown: (shown: boolean) => setSearch({ keys: shown ? undefined : 'off' }),
    show: view.show ?? ('chords' as const),
    setShow: (show: ChordShow) => setSearch({ show: show === 'chords' ? undefined : show }),
    saveAs: () => askToSave(false),
    startNew: () => replaceInHand(() => startNew(store), t('chordPlayer.started')),
    share() {
      if (saved) return setSharing(true)
      askToSave(true)
    },
    saved,
    sharing,
    setSharing,
  }
}
