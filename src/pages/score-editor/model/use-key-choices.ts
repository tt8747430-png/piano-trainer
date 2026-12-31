import { useTranslation } from 'react-i18next'
import {
  selectEditorLetters,
  useSettings,
  useSettingsStoreApi,
  type KeyCombo,
} from '@/entities/settings'
import {
  capsOf,
  COMMAND_LIST,
  commandDescription,
  commandLabel,
  commandOf,
  comboOf,
  defaultCombo,
  hasOwnKeys,
  sayText,
  useEditorKeys,
  withKeys,
  type CommandId,
} from '@/features/edit-score'
import { setChosenKeys } from '@/features/preferences'
import { sayUndo } from '@piano/ui'
import { keysSaid, useCapWords, useShortcutAt, type KeyPress } from '@piano/ui/lib'
import { answerToCombo, answerToPress, type ComboAnswer, type Refusal } from './answer-to-press'

const CHOOSABLE = COMMAND_LIST.filter(
  (command) => command.keysOf === undefined && command.id !== 'score/escape',
)

export interface KeyChoice {
  readonly id: CommandId
  readonly label: string
  readonly caps: readonly string[]
  readonly own: boolean
}

export type SaidAnswer =
  | { readonly kind: 'set' }
  | { readonly kind: 'held'; readonly says: string; readonly move: () => void }
  | { readonly kind: 'refused'; readonly says: string }

export function useKeyChoices() {
  const { t } = useTranslation(['editor', 'music'])
  const store = useSettingsStoreApi()
  const letters = useSettings(selectEditorLetters)
  const keys = useEditorKeys()
  const word = useCapWords()
  const usedElsewhere = useShortcutAt()
  const said = (combo: KeyCombo) => keysSaid(capsOf(combo, keys.mac).map(word), keys.mac)
  const set = (id: CommandId, combo: KeyCombo | null) =>
    setChosenKeys(store, letters, withKeys(keys, id, combo))

  const labels = CHOOSABLE.map((command) => commandLabel(t, command))
  const nameOf = (id: CommandId) => {
    const command = commandOf(id)
    const label = commandLabel(t, command)
    const shared = labels.filter((each) => each === label).length > 1
    return (shared ? commandDescription(t, command) : undefined) ?? label
  }
  const choices = CHOOSABLE.map((command): KeyChoice => {
    const combo = comboOf(command, keys)
    return {
      id: command.id,
      label: nameOf(command.id),
      caps: combo === null ? [] : capsOf(combo, keys.mac).map(word),
      own: hasOwnKeys(command.id, keys),
    }
  })

  const refusal = (answer: Refusal): string => {
    switch (answer.kind) {
      case 'modifier':
        return t(keys.mac ? 'chooseKeys.notControl' : 'chooseKeys.notWindows')
      case 'reserved':
        return t('chooseKeys.reserved', { keys: said(answer.combo) })
      case 'piano':
        return t('chooseKeys.piano', { keys: said(answer.combo) })
      case 'fixed':
        return t('chooseKeys.fixed', { keys: said(answer.combo), does: sayText(t, answer.does) })
      case 'elsewhere':
        return t('chooseKeys.fixed', { keys: said(answer.combo), does: answer.does })
    }
  }
  const settle = (id: CommandId, answer: ComboAnswer): SaidAnswer => {
    if (answer.kind === 'held')
      return {
        kind: 'held',
        says: t('chooseKeys.held', { keys: said(answer.combo), command: nameOf(answer.by) }),
        move: () => set(id, answer.combo),
      }
    set(id, answer.combo)
    return { kind: 'set' }
  }

  return {
    choices,
    anyOwn: Object.keys(keys.chosen ?? {}).length > 0,
    press: (id: CommandId, pressed: KeyPress): SaidAnswer | null => {
      const answer = answerToPress(pressed, id, keys, usedElsewhere)
      if (answer === null) return null
      return answer.kind === 'free' || answer.kind === 'held'
        ? settle(id, answer)
        : { kind: 'refused', says: refusal(answer) }
    },
    remove: (id: CommandId) => set(id, null),
    reset: (id: CommandId): SaidAnswer => {
      const usual = defaultCombo(commandOf(id), keys)
      if (usual !== null) return settle(id, answerToCombo(usual, id, keys))
      set(id, null)
      return { kind: 'set' }
    },
    resetAll: () => {
      const before = keys.chosen ?? {}
      setChosenKeys(store, letters, {})
      sayUndo(t('chooseKeys.resetAllDone'), () => setChosenKeys(store, letters, before))
    },
  }
}
