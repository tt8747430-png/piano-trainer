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
import { usePalettePlace } from './palette-place'
import { CommandKey, PaletteKey, type Remembered } from './palette-keys'

interface CornerOption<K extends string> {
  readonly key: K
  readonly label: string
}

function CornerKey<K extends string>({
  command,
  label,
  options,
  chosen,
  onChoose,
  remembered = true,
}: Remembered & {
  command: PaletteCommand
  label: string
  options: readonly CornerOption<K>[]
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
  const inRow = usePalettePlace().written !== null
  const choices = t('toolbox.choices', { name: label })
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
      corner={
        <DropdownMenu open={open && !disabled} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={choices}
                title={choices}
                disabled={disabled}
                className={cn(
                  'absolute end-0 grid w-6 rounded-inner reacts focus-visible:-outline-offset-3',
                  state.checked === true
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground disabled:text-muted-foreground/40 aria-expanded:text-foreground',
                  inRow ? 'inset-y-0 place-items-center' : 'bottom-0 h-6 place-items-end p-1',
                )}
              >
                {inRow ? (
                  <Chevron opens="down" className="text-current" />
                ) : (
                  <svg aria-hidden viewBox="0 0 8 8" className="size-2" fill="currentColor">
                    <path d="M8 0v8H0z" />
                  </svg>
                )}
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
    <CornerKey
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
    <CornerKey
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
    <CornerKey
      command="score/dot"
      label={t('toolbox.dottedCount', { count: dotting })}
      options={DOT_COUNTS.map((each) => ({
        key: String(each),
        label: t('toolbox.dots', { count: each }),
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
    <CornerKey
      command="score/grace"
      label={t(`toolbox.grace.${kind}`)}
      options={GRACE_KINDS.map((each) => ({ key: each, label: t(`toolbox.grace.${each}`) }))}
      chosen={kind}
      onChoose={(each) => actions.dispatch({ type: 'graceKind', kind: each })}
      {...props}
    />
  )
}

const CORNER_KEYS = {
  'score/dot': DotKey,
  'score/grace': GraceKey,
  'score/insert': InsertKey,
  'score/new-voice': CreateVoiceKey,
} as const satisfies Partial<Record<PaletteCommand, (props: Remembered) => ReactNode>>

const hasCorner = (command: PaletteCommand): command is keyof typeof CORNER_KEYS =>
  Object.hasOwn(CORNER_KEYS, command)

export function RecentCommandKey({ command }: { command: PaletteCommand }) {
  const Key = hasCorner(command) ? CORNER_KEYS[command] : null
  return Key ? <Key remembered={false} /> : <CommandKey command={command} remembered={false} />
}
