import { localText, useLocale } from '@/shared/i18n'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectSaved,
  SHEET_TEMPO,
  selectScratchName,
  useChordSheets,
  useChordSheetsStoreApi,
  type ChordSheetEntry,
} from '@/entities/chord-sheet'
import { holdSheet, markOpened, saveAsMine, startNew } from '@/features/manage-chord-sheets'
import { openLink } from '@/features/share-chord-sheet'
import { useChordShare } from '@/shared/lib/chord-share'
import { lineSheet, sheetToText } from '@/shared/lib/arrangement'
import {
  C_MAJOR,
  keyFromParam,
  numeralChord,
  numeralsLine,
  parseNumerals,
  type Numeral,
} from '@/shared/lib/music'
import { useSetSearch } from '@/shared/lib'
import { say, sayDone, sayUndo, sayWhile } from '@/shared/ui'
import {
  useChordSheet,
  type ChordPanel,
  type ChordShow,
  type ChordPlayerRoutes,
  type ChordPlayerView,
} from '@/widgets/chord-player'

export function useChordPlayerPage() {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const view = useSearch({ from: '/full-screen/practice/chord-player' })
  const navigate = useNavigate()
  const setSearch = useSetSearch<ChordPlayerView>()
  const store = useChordSheetsStoreApi()
  const hand = useChordSheet(view.sheet)
  const saved = useChordSheets(selectSaved(view.sheet))
  const [saving, setSaving] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const [shareAfterSave, setShareAfterSave] = useState(false)
  const chordShare = useChordShare()
  const scratchName = useChordSheets(selectScratchName)
  const name = saved?.name ?? scratchName ?? t('chordPlayer.untitled')

  const openSheet = (sheet: string | undefined) =>
    void navigate({
      to: '/practice/chord-player',
      search: sheet === undefined ? {} : { sheet },
      replace: true,
    })

  const hold = (entry: ChordSheetEntry, named: string) => {
    const before = holdSheet(store, { entry, name: named })
    openSheet(undefined)
    sayUndo(t('chordPlayer.opened', { name: named }), () => void holdSheet(store, before))
  }

  const arrived = useRef(false)
  const arrive = useEffectEvent(() => {
    if (arrived.current || (view.p === undefined && view.link === undefined)) return
    arrived.current = true
    const current = store.getState().scratch
    if (view.link !== undefined) {
      const linkId = view.link
      sayWhile(t('chordPlayer.online.opening'))
      void openLink(chordShare, store, linkId).then((opened) => {
        if (opened.ok && opened.value) {
          sayDone()
          return openSheet(opened.value)
        }
        openSheet(undefined)
        say(t(opened.ok ? 'chordPlayer.online.notFound' : 'chordPlayer.online.openFailed'))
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
    hold({ ...current, text: sheetToText(sheet) }, numeralsLine(numerals))
  })
  useEffect(() => arrive(), [view.p, view.link])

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
    openLine(numerals: readonly Numeral[], minor: boolean, said: string) {
      if (!hand) return
      const key = { tonic: hand.sheet.key.tonic, minor }
      const sheet = lineSheet(
        numerals.map((numeral) => numeralChord(numeral, key, 'triads')),
        key,
        hand.sheet.meter,
      )
      hold({ ...hand.entry, text: sheetToText(sheet) }, said)
    },
    openChart(chart, named) {
      if (!hand) return
      hold(
        {
          ...hand.entry,
          text: sheetToText(chart.sheet),
          draft: null,
          tempo: Math.min(
            SHEET_TEMPO.max,
            Math.max(SHEET_TEMPO.min, chart.tempo ?? hand.entry.tempo),
          ),
        },
        named,
      )
    },
    openSong(song) {
      if (!hand) return
      hold(
        { ...hand.entry, text: song.text, draft: null, tempo: song.tempo },
        song.version ? `${song.name} · ${localText(song.version, locale)}` : song.name,
      )
    },
  }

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
    saving,
    setSaving,
    startSaving: () => setSaving(name),
    startNew() {
      const { scratch, scratchName } = store.getState()
      const was = view.sheet
      startNew(store)
      openSheet(undefined)
      sayUndo(t('chordPlayer.started'), () => {
        holdSheet(store, { entry: scratch, name: scratchName })
        openSheet(was)
      })
    },
    saveAs(named: string) {
      if (!hand) return
      const id = saveAsMine(store, named, hand.entry)
      if (!id) return say(t('chordPlayer.save.full'))
      setSaving(null)
      openSheet(id)
      say(t('chordPlayer.save.saved', { name: named.trim() }))
      if (shareAfterSave) {
        setShareAfterSave(false)
        setSharing(true)
      }
    },
    share() {
      if (saved) return setSharing(true)
      setShareAfterSave(true)
      setSaving(name)
    },
    saved,
    shareAfterSave,
    sharing,
    setSharing,
    closeSaving() {
      setSaving(null)
      setShareAfterSave(false)
    },
  }
}
