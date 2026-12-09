import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffNames, useStaffTitle } from '@/entities/piece'
import { VOICE_IDS, VOICES } from '@/features/edit-piece'
import {
  allPlay,
  isSolo,
  movedStaves,
  orderedStaves,
  trackOf,
  withShown,
  withSolo,
  withTrack,
  type TrackId,
} from '@/features/practice'
import { localText, useLocale } from '@/shared/i18n'
import { singleStaff } from '@/shared/lib/notation'
import {
  BackButton,
  GroupAction,
  GroupRows,
  PhonePage,
  RailPanel,
  sayUndo,
  type MenuAction,
} from '@/shared/ui'
import { StaffList, type StaffRow } from '@/widgets/instrument-list'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { instrumentCount, NEW_INSTRUMENTS, voiceOf } from '../model/instruments'
import { useEditorStaves } from '../model/use-editor-staves'
import { useStaffHeads } from '../model/use-staff-heads'

const PIANO: readonly TrackId[] = ['treble', 'bass']

type Deleting = { readonly place: number; readonly name: string } | { readonly piano: string }

export function InstrumentsPanel({ onFold }: { onFold?: (() => void) | undefined }) {
  const { t } = useTranslation(['editor', 'songs', 'player'])
  const locale = useLocale()
  const { actions, store } = useScoreEditorContext()
  const heads = useStaffHeads()
  const leadSheet = useEditorState((state) => state.draft.leadSheet)
  const names = useStaffNames(heads)
  const titleOf = useStaffTitle()
  const [staves, setStaves] = useEditorStaves()
  const [picking, setPicking] = useState(false)
  const tracks: TrackId[] = [
    ...heads.map((_, place) => singleStaff(place)),
    ...(leadSheet ? [] : PIANO),
  ]
  const playingAll = allPlay(staves, tracks)
  const instrumentName = (instrument: (typeof NEW_INSTRUMENTS)[number]) =>
    instrument === 'piano'
      ? t('songs:setup.piano')
      : instrument === 'staff'
        ? t('scoreSettings.staff')
        : localText(VOICES[instrument].name, locale)

  const rowOf = (key: string, name: string, own: readonly TrackId[]) => ({
    key,
    name,
    solo: !playingAll && isSolo(staves, own, tracks),
    shown: own.every((id) => trackOf(staves, id).show),
    onSolo: () => setStaves(withSolo(staves, own, tracks)),
    onShow: (shown: boolean) => setStaves(withShown(staves, own, shown, tracks)),
  })
  const lastStaff = leadSheet && heads.length === 1
  const single: StaffRow[] = heads.map((head, place) => {
    const name = titleOf(names[place], place)
    const kind = voiceOf(head.name) ?? 'staff'
    const change: MenuAction[] = [...VOICE_IDS, 'staff' as const].map((instrument) => ({
      key: `change-${instrument}`,
      label: instrumentName(instrument),
      group: t('instruments.change'),
      checked: kind === instrument,
      onSelect: () =>
        actions.dispatch(
          instrument === 'staff'
            ? { type: 'staffInstrument', place, clef: head.clef }
            : {
                type: 'staffInstrument',
                place,
                name: VOICES[instrument].name,
                clef: VOICES[instrument].clef,
              },
        ),
    }))
    return {
      ...rowOf(singleStaff(place), name, [singleStaff(place)]),
      glyph: kind !== 'staff' && VOICES[kind].sung ? ('voice' as const) : ('staff' as const),
      movable: true,
      onRename: (text: string) => actions.dispatch({ type: 'renameStaff', place, name: text }),
      actions: [
        ...change,
        {
          key: 'delete',
          label: t('instruments.delete'),
          icon: Trash2,
          destructive: true,
          hidden: lastStaff,
          onSelect: () => remove({ place, name }),
        },
      ],
    }
  })
  const piano: StaffRow[] = leadSheet
    ? []
    : [
        {
          ...rowOf('piano', t('songs:setup.piano'), PIANO),
          glyph: 'piano' as const,
          movable: false,
          actions: [
            {
              key: 'delete',
              label: t('instruments.delete'),
              icon: Trash2,
              destructive: true,
              hidden: heads.length === 0,
              onSelect: () => remove({ piano: t('songs:setup.piano') }),
            },
          ],
        },
      ]
  const reorder = (order: readonly number[]) => {
    if (order.every((at, i) => at === i)) return
    actions.dispatch({ type: 'orderStaves', order })
    setStaves(orderedStaves(staves, order))
  }
  const draft = store.getState().draft
  const offered = NEW_INSTRUMENTS.flatMap((instrument) => {
    const more = instrumentCount(draft, instrument).more
    return more ? [{ key: instrument, label: instrumentName(instrument), more }] : []
  })
  const remove = (target: Deleting) => {
    const before = staves
    if ('piano' in target) {
      actions.dispatch({ type: 'piano', hidden: true })
      setStaves(PIANO.reduce((kept, id) => withTrack(kept, id, { play: true, show: true }), staves))
    } else {
      actions.dispatch({ type: 'removeStaff', place: target.place })
      setStaves(movedStaves(staves, target.place, null))
    }
    sayUndo(
      'piano' in target
        ? t('instruments.pianoHidden')
        : t('instruments.deleted', { staff: target.name }),
      () => {
        actions.dispatch({ type: 'undo' })
        setStaves(before)
      },
    )
  }
  const pick = (
    <GroupRows surface="sheet" label={t('instruments.new')}>
      {offered.map((each) => (
        <GroupAction
          key={each.key}
          tone="ink"
          label={each.label}
          onClick={() => {
            actions.dispatch(each.more)
            setPicking(false)
          }}
        />
      ))}
    </GroupRows>
  )
  const list = (
    <StaffList
      label={t('scoreSettings.instruments')}
      rows={[...single, ...piano]}
      onMove={(order) => reorder(order.map((key) => Number(key.slice('staff'.length))))}
      onNew={offered.length > 0 ? () => setPicking(true) : undefined}
    />
  )
  if (onFold)
    return picking ? (
      <RailPanel
        title={t('instruments.new')}
        back={<BackButton label={t('instruments.backTo')} onClick={() => setPicking(false)} />}
        onFold={onFold}
      >
        {pick}
      </RailPanel>
    ) : (
      <RailPanel title={t('player:rail.instruments')} onFold={onFold}>
        {list}
      </RailPanel>
    )
  return (
    <>
      {list}
      <PhonePage open={picking} title={t('instruments.new')} onBack={() => setPicking(false)}>
        {pick}
      </PhonePage>
    </>
  )
}
