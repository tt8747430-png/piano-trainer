import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  changedGroup,
  changedPlayer,
  groupsOf,
  isSplittable,
  joinedPlayer,
  nextJoinable,
  playerInGroup,
  playerInNewGroup,
  playersOf,
  splitPlayer,
  staffOrderFor,
  useStaffNames,
  useStaffTitle,
  withoutGroup,
  type CastEdit,
  type Player,
} from '@/entities/piece'
import { VOICE_IDS, VOICES } from '@/features/edit-score'
import { allPlay, isSolo, trackOf, withShown, withSolo, type TrackId } from '@/features/playback'
import { localText, useLocale } from '@/shared/i18n'
import { isSingleStaff, staffPlace } from '@/shared/lib/notation'
import {
  BackButton,
  Group,
  type MenuAction,
  type MenuItem,
  PhonePage,
  RailPanel,
  Row,
  sayUndo,
} from '@/shared/ui'
import { StaffList, type StaffGroupHead, type StaffRow } from '@/widgets/collection'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { instrumentCount, NEW_INSTRUMENTS, voiceOf } from '../model/instruments'
import { useEditorStaves } from '../model/use-editor-staves'
import { useRemoveStaff } from '../model/use-remove-staff'

const KEYBOARDS = ['piano', 'organ'] as const

const glyphOf = (player: Player): StaffRow['glyph'] =>
  player.instrument === 'voice'
    ? 'voice'
    : player.instrument === 'piano' || player.instrument === 'organ'
      ? 'piano'
      : 'staff'

export function PlayersPanel({ onFold }: { onFold?: (() => void) | undefined }) {
  const { t } = useTranslation(['editor', 'songs', 'player'])
  const locale = useLocale()
  const { actions, store } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const players = playersOf(draft)
  const groups = groupsOf(draft)
  const staffNames = useStaffNames(draft.staves)
  const ownNames = useStaffNames(players)
  const groupNames = useStaffNames(groups)
  const titleOf = useStaffTitle()
  const [staves, setStaves] = useEditorStaves()
  const [picking, setPicking] = useState(false)
  const remove = useRemoveStaff()
  const tracks: TrackId[] = players.flatMap((player) => player.staves)
  const playingAll = allPlay(staves, tracks)
  const castTo = (cast: CastEdit) => actions.dispatch({ type: 'cast', cast })
  const instrumentName = (instrument: (typeof NEW_INSTRUMENTS)[number]) =>
    instrument === 'piano'
      ? t('songs:setup.piano')
      : instrument === 'staff'
        ? t('scoreSettings.staff')
        : localText(VOICES[instrument].name, locale)
  const nameOf = (player: Player, at: number): string => {
    const own = ownNames[at]
    if (own !== undefined) return own
    const [first] = player.staves
    if (first === undefined || !isSingleStaff(first)) return t('songs:setup.piano')
    return titleOf(staffNames[staffPlace(first)], staffPlace(first))
  }
  const names = players.map(nameOf)
  const groupName = (at: number) => {
    const group = groups[at]
    return (
      groupNames[at] ??
      (group?.choir ? t('instruments.groupNames.choir') : t('instruments.groupNames.group'))
    )
  }
  const detailOf = (player: Player, name: string): string =>
    [
      ...(player.kind === 'section' ? [t('instruments.section')] : []),
      ...(player.staves.every(isSingleStaff) ||
      t(`instruments.instrumentNames.${player.instrument}`) === name
        ? []
        : [t(`instruments.instrumentNames.${player.instrument}`)]),
      ...(player.staves.length > 1
        ? [t('instruments.staves', { count: player.staves.length })]
        : []),
    ].join(' · ')
  const undone = (message: string, cast: CastEdit) => {
    const was = { players: playersOf(draft), groups: groupsOf(draft) }
    castTo(cast)
    sayUndo(message, () => castTo(was))
  }
  const instrumentItems = (player: Player): MenuAction[] => {
    const [only, more] = player.staves
    if (only !== undefined && more === undefined && isSingleStaff(only)) {
      const place = staffPlace(only)
      const head = draft.staves[place]
      const kind = voiceOf(head?.name) ?? 'staff'
      return [...VOICE_IDS, 'staff' as const].map((instrument) => ({
        key: `instrument-${instrument}`,
        label: instrumentName(instrument),
        checked: kind === instrument,
        onSelect: () =>
          actions.dispatch(
            instrument === 'staff'
              ? { type: 'staffInstrument', place, clef: head?.clef ?? 'treble' }
              : {
                  type: 'staffInstrument',
                  place,
                  name: VOICES[instrument].name,
                  clef: VOICES[instrument].clef,
                },
          ),
      }))
    }
    return KEYBOARDS.map((instrument) => ({
      key: `instrument-${instrument}`,
      label: t(`instruments.instrumentNames.${instrument}`),
      checked: player.instrument === instrument,
      onSelect: () => castTo(changedPlayer(draft, player.id, { instrument })),
    }))
  }
  const groupItems = (player: Player): MenuAction[] => {
    const inGroup = groups.find((group) => group.players.includes(player.id))
    return [
      {
        key: 'group-none',
        label: t('instruments.noGroup'),
        checked: inGroup === undefined,
        onSelect: () => castTo(playerInGroup(draft, player.id, null)),
      },
      ...groups.map((group, at) => ({
        key: `group-${group.id}`,
        label: groupName(at),
        checked: inGroup?.id === group.id,
        onSelect: () => castTo(playerInGroup(draft, player.id, group.id)),
      })),
      {
        key: 'group-new',
        label: t('instruments.newGroup'),
        group: 'new',
        unnamed: true,
        onSelect: () => castTo(playerInNewGroup(draft, player.id)),
      },
    ]
  }
  const removePlayer = (player: Player, name: string) => {
    const places = player.staves.filter(isSingleStaff).map(staffPlace)
    if (places.length === 0) {
      remove({ piano: name })
      return
    }
    const before = store.getState().draft
    actions.dispatch({ type: 'removeStaff', place: Math.min(...places), count: places.length })
    if (store.getState().draft === before) return
    sayUndo(t('instruments.deleted', { staff: name }), () => {
      const { past } = store.getState()
      const at = past.findLastIndex((snapshot) => snapshot.draft === before)
      if (at >= 0) actions.dispatch({ type: 'undoTo', steps: past.length - at })
    })
  }
  const lastStaff = draft.leadSheet && players.length === 1
  const rows: StaffRow[] = players.map((player, at) => {
    const name = names[at] ?? ''
    const inGroup = groups.find((group) => group.players.includes(player.id))
    const next = nextJoinable(draft, player.id)
    const nextAt = players.findIndex((each) => each.id === next?.id)
    const menu: MenuItem[] = [
      {
        key: 'solo-player',
        label: t('instruments.kinds.solo'),
        group: 'kind',
        unnamed: true,
        checked: player.kind === 'solo',
        onSelect: () => castTo(changedPlayer(draft, player.id, { kind: 'solo' })),
      },
      {
        key: 'section-player',
        label: t('instruments.kinds.section'),
        group: 'kind',
        unnamed: true,
        checked: player.kind === 'section',
        onSelect: () => castTo(changedPlayer(draft, player.id, { kind: 'section' })),
      },
      {
        key: 'instrument',
        label: t('instruments.instrument'),
        group: 'settings',
        unnamed: true,
        value:
          instrumentItems(player).find((each) => each.checked)?.label ??
          t(`instruments.instrumentNames.${player.instrument}`),
        items: instrumentItems(player),
      },
      {
        key: 'group',
        label: t('instruments.group'),
        group: 'settings',
        unnamed: true,
        value: inGroup ? groupName(groups.indexOf(inGroup)) : t('instruments.noGroup'),
        items: groupItems(player),
      },
      {
        key: 'chords',
        label: t('instruments.chordSymbols'),
        group: 'settings',
        unnamed: true,
        checked: player.chords === true,
        onSelect: () => castTo(changedPlayer(draft, player.id, { chords: player.chords !== true })),
      },
      {
        key: 'split',
        label: t('instruments.split'),
        group: 'staves',
        unnamed: true,
        hidden: !isSplittable(player),
        onSelect: () => castTo(splitPlayer(draft, player.id)),
      },
      {
        key: 'join',
        label: t('instruments.join', { next: names[nextAt] ?? '' }),
        group: 'staves',
        unnamed: true,
        hidden: next === undefined,
        onSelect: () => castTo(joinedPlayer(draft, player.id)),
      },
      {
        key: 'delete',
        label: t('instruments.delete'),
        icon: Trash2,
        destructive: true,
        hidden: lastStaff || (!player.staves.some(isSingleStaff) && draft.staves.length === 0),
        onSelect: () => removePlayer(player, name),
      },
    ]
    const own = player.staves
    return {
      key: player.id,
      name,
      detail: detailOf(player, name),
      ...(inGroup ? { group: inGroup.id } : {}),
      glyph: glyphOf(player),
      movable: player.staves.every(isSingleStaff),
      solo: !playingAll && isSolo(staves, own, tracks),
      shown: own.every((id) => trackOf(staves, id).show),
      onSolo: () => setStaves(withSolo(staves, own, tracks)),
      onShow: (shown: boolean) => setStaves(withShown(staves, own, shown, tracks)),
      onRename: (text: string) =>
        actions.dispatch({ type: 'renamePlayer', id: player.id, name: text }),
      actions: menu,
    }
  })
  const heads: StaffGroupHead[] = groups.map((group, at) => ({
    key: group.id,
    name: groupName(at),
    actions: [
      {
        key: 'choir',
        label: t('instruments.condenseChoir'),
        checked: group.choir === true,
        onSelect: () => castTo(changedGroup(draft, group.id, { choir: group.choir !== true })),
      },
      {
        key: 'remove',
        label: t('instruments.removeGroup'),
        destructive: true,
        onSelect: () =>
          undone(
            t('instruments.groupRemoved', { group: groupName(at) }),
            withoutGroup(draft, group.id),
          ),
      },
    ],
  }))
  const reorder = (order: readonly string[]) => {
    const places = staffOrderFor(draft, order)
    if (places.length !== draft.staves.length || places.every((at, i) => at === i)) return
    actions.dispatch({ type: 'orderStaves', order: places })
  }
  const offered = NEW_INSTRUMENTS.flatMap((instrument) => {
    const more = instrumentCount(draft, instrument).more
    return more ? [{ key: instrument, label: instrumentName(instrument), more }] : []
  })
  const pick = (
    <Group label={t('instruments.new')}>
      {offered.map((each) => (
        <Row
          key={each.key}
          title={each.label}
          onClick={() => {
            actions.dispatch(each.more)
            setPicking(false)
          }}
        />
      ))}
    </Group>
  )
  const list = (
    <StaffList
      label={t('instruments.players')}
      rows={rows}
      groups={heads}
      onMove={reorder}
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
