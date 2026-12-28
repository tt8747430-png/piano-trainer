import { useLocale } from '@piano/ui/lib'
import { Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  changedGroup,
  closedScore,
  pianoReduction,
  openedScore,
  changedPlayer,
  groupsOf,
  INSTRUMENTS_MAX,
  isSplittable,
  joinedPlayer,
  nextJoinable,
  openingInstrument,
  playerInGroup,
  playerInNewGroup,
  playerStaves,
  playersOf,
  splitPlayer,
  staffOrderFor,
  usePlayerNames,
  useStaffNames,
  withoutGroup,
  type CastEdit,
  type Player,
} from '@/entities/piece'
import {
  INSTRUMENT_FAMILIES,
  instrumentInfo,
  lowerClefOf,
  transpositionOf,
  useEditorState,
  useScoreEditorContext,
  instrumentCount,
  instrumentNamed,
  type ScoreInstrument,
  useRemoveStaff,
} from '@/features/edit-score'
import { allPlay, isSolo, trackOf, withShown, withSolo, type TrackId } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { isSingleStaff, staffPlace } from '@piano/music/notation'
import {
  Group,
  type MenuAction,
  type MenuItem,
  RailPanel,
  Row,
  sayUndo,
  BackButton,
  AdaptiveDialog,
} from '@piano/ui'
import { StaffList, type StaffGroupHead, type StaffRow } from './StaffList'
import { useEditorStaves } from './use-editor-staves'
import { MovementsList } from './MovementsList'

const KEYBOARDS = ['piano', 'organ'] as const

const glyphOf = (player: Player): StaffRow['glyph'] =>
  openingInstrument(player) === 'voice'
    ? 'voice'
    : openingInstrument(player) === 'piano' || openingInstrument(player) === 'organ'
      ? 'piano'
      : 'staff'

export function PlayersPanel({ onFold }: { onFold?: (() => void) | undefined }) {
  const { t } = useTranslation(['editor', 'songs', 'player'])
  const locale = useLocale()
  const { actions, store } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const merges = useMemo(() => closedScore(draft) !== draft, [draft])
  const opens = useMemo(() => openedScore(draft) !== draft, [draft])
  const reduces = useMemo(() => pianoReduction(draft) !== draft, [draft])
  const players = playersOf(draft)
  const groups = groupsOf(draft)
  const groupNames = useStaffNames(groups)
  const [staves, setStaves] = useEditorStaves()
  const [picking, setPicking] = useState(false)
  const remove = useRemoveStaff()
  const tracks: TrackId[] = players.flatMap((player) => playerStaves(player))
  const playingAll = allPlay(staves, tracks)
  const castTo = (cast: CastEdit) => actions.dispatch({ type: 'cast', cast })
  const instrumentName = (instrument: ScoreInstrument) =>
    instrument === 'piano'
      ? t('songs:setup.piano')
      : instrument === 'staff'
        ? t('scoreSettings.staff')
        : localText(instrumentInfo(instrument).name, locale)
  const families = INSTRUMENT_FAMILIES.map(({ family, instruments }) => ({
    name: t(`instruments.families.${family}`),
    instruments,
  }))
  const playerNames = usePlayerNames(draft)
  const names = players.map((player) => playerNames.get(player.id) ?? '')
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
      ...(playerStaves(player).every(isSingleStaff) ||
      t(`instruments.instrumentNames.${openingInstrument(player)}`) === name
        ? []
        : [t(`instruments.instrumentNames.${openingInstrument(player)}`)]),
      ...(playerStaves(player).length > 1
        ? [t('instruments.staves', { count: playerStaves(player).length })]
        : []),
    ].join(' · ')
  const undone = (message: string, cast: CastEdit) => {
    const was = { players: playersOf(draft), groups: groupsOf(draft) }
    castTo(cast)
    sayUndo(message, () => castTo(was))
  }
  const instrumentItems = (player: Player): MenuAction[] => {
    const [only, more] = playerStaves(player)
    if (only !== undefined && more === undefined && isSingleStaff(only)) {
      const place = staffPlace(only)
      const head = draft.staves[place]
      const kind = instrumentNamed(head?.name) ?? 'staff'
      const choices = [
        ...families.flatMap(({ name, instruments }) =>
          instruments.map((instrument) => ({ instrument, group: name })),
        ),
        { instrument: 'staff', group: t('instruments.families.other') },
      ]
      return choices.map(({ instrument, group }) => ({
        key: `instrument-${instrument}`,
        label: instrumentName(instrument),
        group,
        checked: kind === instrument,
        onSelect: () =>
          actions.dispatch(
            instrument === 'staff'
              ? { type: 'staffInstrument', place, clef: head?.clef ?? 'treble' }
              : {
                  type: 'staffInstrument',
                  place,
                  name: instrumentInfo(instrument).name,
                  clef: instrumentInfo(instrument).clef,
                },
          ),
      }))
    }
    return KEYBOARDS.map((instrument) => ({
      key: `instrument-${instrument}`,
      label: t(`instruments.instrumentNames.${instrument}`),
      checked: openingInstrument(player) === instrument,
      onSelect: () => castTo(changedPlayer(draft, player.id, { instrument })),
    }))
  }
  const heldName = (player: Player, at: number): string => {
    const held = player.instruments[at]
    const [first] = held?.staves ?? []
    const own =
      held?.name ??
      (first && isSingleStaff(first) ? draft.staves[staffPlace(first)]?.name : undefined)
    if (own !== undefined) return typeof own === 'string' ? own : localText(own, locale)
    return t(`instruments.instrumentNames.${held?.instrument ?? 'other'}`)
  }
  const addItems = (player: Player): MenuAction[] =>
    families.flatMap(({ name, instruments }) =>
      instruments.map((instrument) => {
        const info = instrumentInfo(instrument)
        const lower = lowerClefOf(instrument)
        const shift = transpositionOf(instrument)
        return {
          key: `add-${instrument}`,
          label: instrumentName(instrument),
          group: name,
          onSelect: () =>
            actions.dispatch({
              type: 'addInstrument',
              player: player.id,
              name: info.name,
              clef: info.clef,
              ...(lower === undefined ? {} : { lower }),
              ...(shift ? { transposition: shift } : {}),
            }),
        }
      }),
    )
  const laterItems = (player: Player, act: (at: number) => void): MenuAction[] =>
    player.instruments.flatMap((_, at) =>
      at === 0 ? [] : [{ key: `held-${at}`, label: heldName(player, at), onSelect: () => act(at) }],
    )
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
    const places = playerStaves(player).filter(isSingleStaff).map(staffPlace)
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
          t(`instruments.instrumentNames.${openingInstrument(player)}`),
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
        key: 'add-instrument',
        label: t('instruments.addInstrument'),
        group: 'instruments',
        unnamed: true,
        hidden: player.instruments.length >= INSTRUMENTS_MAX,
        items: addItems(player),
      },
      {
        key: 'move-instrument',
        label: t('instruments.moveInstrumentUp'),
        group: 'instruments',
        unnamed: true,
        hidden: player.instruments.length < 2,
        items: laterItems(player, (at) =>
          actions.dispatch({ type: 'moveInstrumentUp', player: player.id, at }),
        ),
      },
      {
        key: 'remove-instrument',
        label: t('instruments.removeInstrument'),
        group: 'instruments',
        unnamed: true,
        hidden: player.instruments.length < 2,
        items: player.instruments.map((_, at) => ({
          key: `remove-${at}`,
          label: heldName(player, at),
          onSelect: () => actions.dispatch({ type: 'removeInstrument', player: player.id, at }),
        })),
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
        hidden:
          lastStaff || (!playerStaves(player).some(isSingleStaff) && draft.staves.length === 0),
        onSelect: () => removePlayer(player, name),
      },
    ]
    const own = playerStaves(player)
    return {
      key: player.id,
      name,
      detail: detailOf(player, name),
      ...(inGroup ? { group: inGroup.id } : {}),
      glyph: glyphOf(player),
      movable: playerStaves(player).every(isSingleStaff),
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
  const offeredOf = (instruments: readonly ScoreInstrument[]) =>
    instruments.flatMap((instrument) => {
      const more = instrumentCount(draft, instrument).more
      return more ? [{ key: instrument, label: instrumentName(instrument), more }] : []
    })
  const offered = [
    ...INSTRUMENT_FAMILIES.map(({ family, instruments }) => ({
      key: family,
      name: t(`instruments.families.${family}`),
      choices: offeredOf(family === 'keyboards' ? ['piano', ...instruments] : instruments),
    })),
    {
      key: 'other',
      name: t('instruments.families.other'),
      choices: offeredOf(['staff']),
    },
  ].filter(({ choices }) => choices.length > 0)
  const pick = offered.map(({ key, name, choices }) => (
    <Group key={key} title={name}>
      {choices.map((each) => (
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
  ))
  const list = (
    <>
      <StaffList
        label={t('instruments.players')}
        rows={rows}
        groups={heads}
        onMove={reorder}
        onNew={offered.length > 0 ? () => setPicking(true) : undefined}
      />
      {merges || opens || reduces ? (
        <Group title={t('instruments.groupNames.choir')}>
          {merges ? (
            <Row
              title={t('choirStaves.close')}
              detail={t('choirStaves.closeDetail')}
              onClick={() => actions.dispatch({ type: 'closeScore' })}
            />
          ) : null}
          {opens ? (
            <Row
              title={t('choirStaves.open')}
              detail={t('choirStaves.openDetail')}
              onClick={() => actions.dispatch({ type: 'openScore' })}
            />
          ) : null}
          {reduces ? (
            <Row
              title={t('choirStaves.reduce')}
              detail={t('choirStaves.reduceDetail')}
              onClick={() => actions.dispatch({ type: 'reduceToPiano' })}
            />
          ) : null}
        </Group>
      ) : null}
      <MovementsList />
    </>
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
      <AdaptiveDialog
        phone="page"
        open={picking}
        onOpenChange={setPicking}
        title={t('instruments.new')}
      >
        {pick}
      </AdaptiveDialog>
    </>
  )
}
