import { Chevron } from '@piano/ui'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { hasFinePointer, useLongPress } from '@/shared/lib'
import {
  DOT_COUNTS,
  INSERT_SCOPES,
  type GraceKind,
  useEditorState,
  useScoreEditorContext,
  useCommand,
  useCommandLabel,
} from '@/features/edit-score'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import { faceOf, type PaletteCommand } from './faces/command-faces'
import { DottedValue, GraceSign } from './faces/live-signs'
import { CommandKey, PaletteKey, type Remembered } from './palette-keys'

interface ChoiceOption<K extends string> {
  readonly key: K
  readonly label: string
  readonly picture?: ReactNode
}

function ChoicesKey<K extends string>({
  command,
  label,
  options,
  chosen,
  onChoose,
  remembered = true,
}: Remembered & {
  command: PaletteCommand
  label: string
  options: readonly ChoiceOption<K>[]
  chosen: K
  onChoose: (key: K) => void
}) {
  const { t } = useTranslation('editor')
  const [open, setOpen] = useState(false)
  const { state, reason, run } = useCommand(command)
  const disabled = !state.enabled
  const press = useLongPress({
    onLongPress: () => {
      if (!disabled) setOpen(true)
    },
    onTap: () => run(hasFinePointer() ? 'pointer' : 'touch'),
  })
  const opens = t('toolbox.choices', { name: label })
  return (
    <PaletteKey
      label={label}
      command={command}
      tool={remembered ? command : undefined}
      {...(state.checked === undefined ? {} : { pressed: state.checked })}
      disabled={disabled}
      reason={disabled ? reason : undefined}
      {...press}
      onContextMenu={(event) => {
        event.preventDefault()
        if (!disabled) setOpen(true)
      }}
      choices={
        <DropdownMenu open={open && !disabled} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={opens}
                title={opens}
                disabled={disabled}
                className={cn(
                  'absolute inset-y-0 end-0 grid w-6 place-items-center rounded-inner reacts focus-visible:-outline-offset-3',
                  state.checked === true
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground disabled:text-muted-foreground/40 aria-expanded:text-foreground',
                )}
              >
                <Chevron opens="down" className="text-current" />
              </button>
            }
          />
          <DropdownMenuContent side="right" align="start">
            <DropdownMenuRadioGroup
              aria-label={label}
              value={chosen}
              onValueChange={(value: K) => onChoose(value)}
            >
              {options.map((option) => (
                <DropdownMenuRadioItem key={option.key} value={option.key} closeOnClick>
                  {option.picture ? (
                    <span className="grid w-8 shrink-0 place-items-center text-xl leading-none whitespace-nowrap">
                      {option.picture}
                    </span>
                  ) : null}
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    >
      {faceOf(command).picture}
    </PaletteKey>
  )
}

export function InsertKey(props: Remembered) {
  const { t } = useTranslation(['editor', 'common'])
  const { actions } = useScoreEditorContext()
  const { label } = useCommand('score/insert')
  const scope = useEditorState((state) => state.insertScope)
  return (
    <ChoicesKey
      command="score/insert"
      label={t('common:withNote', { label, note: t(`toolbox.insert.${scope}`) })}
      options={INSERT_SCOPES.map((each) => ({ key: each, label: t(`toolbox.insert.${each}`) }))}
      chosen={scope}
      onChoose={(each) => actions.dispatch({ type: 'insertScope', scope: each })}
      {...props}
    />
  )
}

const VOICE_COMMANDS = [
  'score/new-voice',
  'score/new-slash-voice',
  'score/next-voice',
] as const satisfies readonly PaletteCommand[]
type VoiceCommand = (typeof VOICE_COMMANDS)[number]

export function CreateVoiceKey(props: Remembered) {
  const [command, setCommand] = useState<VoiceCommand>('score/new-voice')
  const labelOf = useCommandLabel()
  const { actions } = useScoreEditorContext()
  return (
    <ChoicesKey
      command={command}
      label={labelOf(command)}
      options={VOICE_COMMANDS.map((each) => ({ key: each, label: labelOf(each) }))}
      chosen={command}
      onChoose={(each) => {
        setCommand(each)
        actions.run(each, 'pointer')
      }}
      {...props}
    />
  )
}

export function DotKey(props: Remembered) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const dotting = useEditorState((state) => state.dotting)
  return (
    <ChoicesKey
      command="score/dot"
      label={t('toolbox.dottedCount', { count: dotting })}
      options={DOT_COUNTS.map((each) => ({
        key: String(each),
        label: t('toolbox.dots', { count: each }),
        picture: <DottedValue dots={each} />,
      }))}
      chosen={String(dotting)}
      onChoose={(each) => {
        const dots = DOT_COUNTS.find((count) => String(count) === each)
        if (dots === undefined) return
        actions.dispatch({ type: 'dotting', dots })
        actions.dispatch({ type: 'dot', dots })
      }}
      {...props}
    />
  )
}

const GRACE_KINDS = ['acciaccatura', 'appoggiatura'] as const satisfies readonly GraceKind[]

export function GraceKey(props: Remembered) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const kind = useEditorState((state) => state.graceKind)
  return (
    <ChoicesKey
      command="score/grace"
      label={t(`toolbox.grace.${kind}`)}
      options={GRACE_KINDS.map((each) => ({
        key: each,
        label: t(`toolbox.grace.${each}`),
        picture: <GraceSign kind={each} />,
      }))}
      chosen={kind}
      onChoose={(each) => actions.dispatch({ type: 'graceKind', kind: each })}
      {...props}
    />
  )
}

const CHOICES_KEYS = {
  'score/dot': DotKey,
  'score/grace': GraceKey,
  'score/insert': InsertKey,
  'score/new-voice': CreateVoiceKey,
} as const satisfies Partial<Record<PaletteCommand, (props: Remembered) => ReactNode>>

const hasChoices = (command: PaletteCommand): command is keyof typeof CHOICES_KEYS =>
  Object.hasOwn(CHOICES_KEYS, command)

export function RecentCommandKey({ command }: { command: PaletteCommand }) {
  const Key = hasChoices(command) ? CHOICES_KEYS[command] : null
  return Key ? <Key remembered={false} /> : <CommandKey command={command} remembered={false} />
}
