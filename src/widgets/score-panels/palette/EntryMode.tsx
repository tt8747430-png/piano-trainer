import { MousePointer2, SlidersHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type CommandId,
  INSERT_SCOPES,
  useCommand,
  useCommandLabel,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { Button, Choice, Ground, Group, Row, type ButtonIcon } from '@piano/ui'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'
import { Switch } from '@piano/ui/primitives/switch'
import { useKeyTip } from './palette-place'

function ModeKey({ command, word, icon }: { command: CommandId; word: string; icon: ButtonIcon }) {
  const { label, state, reason, run } = useCommand(command)
  const tip = useKeyTip(label, command)
  return (
    <Button
      tone="ghost"
      icon={icon}
      label={label}
      title={tip}
      pressed={state.checked === true}
      disabled={!state.enabled}
      {...(state.enabled || reason === undefined ? {} : { reason })}
      onClick={() => run('pointer')}
      className="min-w-0 flex-1 px-1"
    >
      {word}
    </Button>
  )
}

const SWITCHES = [
  'score/chord-input',
  'score/insert',
  'score/pitch-first',
  'score/lock-duration',
  'score/force-input',
] as const satisfies readonly CommandId[]
const TOUCH_SWITCHES = [...SWITCHES, 'score/add-on-drag'] as const
type EntrySwitch = (typeof TOUCH_SWITCHES)[number]

const ABOUT = {
  'score/chord-input': 'chords',
  'score/insert': 'insert',
  'score/pitch-first': 'pitchFirst',
  'score/lock-duration': 'lock',
  'score/force-input': 'force',
  'score/add-on-drag': 'drag',
} as const satisfies Record<EntrySwitch, string>

function SwitchRow({ command }: { command: EntrySwitch }) {
  const { t } = useTranslation('editor')
  const { label, state, reason, run } = useCommand(command)
  return (
    <label
      title={state.enabled ? undefined : reason}
      className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-1.5 has-disabled:cursor-not-allowed has-disabled:opacity-50"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-base/tight">{label}</span>
        <span className="text-sm text-muted-foreground">{t(`entry.about.${ABOUT[command]}`)}</span>
      </span>
      <Switch
        checked={state.checked === true}
        disabled={!state.enabled}
        onCheckedChange={() => run('pointer')}
      />
    </label>
  )
}

const VOICES = ['score/new-voice', 'score/new-slash-voice'] as const satisfies readonly CommandId[]

function EntryOptions() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const labelOf = useCommandLabel()
  const scope = useEditorState((state) => state.insertScope)
  const chords = useCommand('score/chord-input')
  const insert = useCommand('score/insert')
  const pitchFirst = useCommand('score/pitch-first')
  const lock = useCommand('score/lock-duration')
  const force = useCommand('score/force-input')
  const on = [chords, insert, pitchFirst, lock, force].filter((each) => each.state.checked)
  const [first] = on
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          'flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control px-2 text-start text-sm font-medium reacts',
          first && 'text-link',
        )}
      >
        <SlidersHorizontal aria-hidden className="size-4.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{first?.label ?? t('entry.options')}</span>
        {on.length > 1 ? <span className="tabular-nums">{`+${on.length - 1}`}</span> : null}
      </PopoverTrigger>
      <PopoverContent
        aria-label={t('entry.options')}
        side="right"
        align="start"
        className="flex w-88 flex-col gap-3 p-3"
      >
        <Ground is="popover">
          <Group title={t('entry.options')}>
            {(hasFinePointer() ? SWITCHES : TOUCH_SWITCHES).map((command) => (
              <SwitchRow key={command} command={command} />
            ))}
          </Group>
          {insert.state.checked ? (
            <Group surface="bare" title={t('entry.insertInto')}>
              <Choice
                label={t('entry.insertInto')}
                value={scope}
                options={INSERT_SCOPES.map((value) => ({
                  value,
                  label: t(`toolbox.insert.${value}`),
                }))}
                onChange={(next) => actions.dispatch({ type: 'insertScope', scope: next })}
              />
            </Group>
          ) : null}
          <Group title={t('entry.voices')}>
            {VOICES.map((command) => (
              <Row
                key={command}
                title={labelOf(command)}
                opens={false}
                onClick={() => actions.run(command, 'pointer')}
              />
            ))}
          </Group>
        </Ground>
      </PopoverContent>
    </Popover>
  )
}

export function EntryMode({ hide }: { hide: ReactNode }) {
  const { t } = useTranslation('editor')
  return (
    <div className="flex flex-col gap-1">
      <div role="group" aria-label={t('entry.mode')} className="flex rounded-control bg-muted p-1">
        <ModeKey command="score/select-tool" word={t('entry.select')} icon={MousePointer2} />
        <ModeKey
          command="score/note-input"
          word={t('entry.write')}
          icon={
            <svg aria-hidden viewBox="0 0 24 24" className="size-4.5 shrink-0" fill="currentColor">
              <ellipse cx="9" cy="18" rx="5" ry="3.6" transform="rotate(-20 9 18)" />
              <rect x="12.4" y="3" width="1.8" height="15" />
            </svg>
          }
        />
      </div>
      <div className="flex items-center">
        <EntryOptions />
        {hide}
      </div>
    </div>
  )
}
