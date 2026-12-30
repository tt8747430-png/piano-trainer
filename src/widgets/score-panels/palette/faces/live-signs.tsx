import { useTranslation } from 'react-i18next'
import { MusicSign } from '@piano/ui/music'
import type { SmuflName } from '@piano/ui/smufl'
import type { SwingStrength, SwingUnit, TempoUnit } from '@piano/music'
import { shownValue, useEditorState, VALUE_GLYPHS, type GraceKind } from '@/features/edit-score'
import { NOTE_GLYPH } from './key-face'

export function DottedValue({ dots }: { dots?: number }) {
  const dotting = useEditorState((state) => state.dotting)
  const value = useEditorState((state) => shownValue(state)?.value ?? 4)
  return (
    <span aria-hidden data-slot="note-value" className={NOTE_GLYPH}>
      {VALUE_GLYPHS[value]}
      {Array.from({ length: dots ?? dotting }, (_, dot) => (
        <span
          key={dot}
          className="ms-[0.08em] inline-block size-[0.16em] rounded-full bg-current first:ms-0"
        />
      ))}
    </span>
  )
}

const GRACE_GLYPHS = {
  appoggiatura: 'graceNoteAppoggiaturaStemUp',
  acciaccatura: 'graceNoteAcciaccaturaStemUp',
} as const satisfies Readonly<Record<GraceKind, SmuflName>>

export function GraceSign({ kind }: { kind?: GraceKind }) {
  const chosen = useEditorState((state) => state.graceKind)
  return <MusicSign sign={GRACE_GLYPHS[kind ?? chosen]} />
}

export function InsertSign() {
  const { t } = useTranslation('editor')
  return (
    <span aria-hidden className="text-sm font-semibold">
      {t('bars.insertSign')}
    </span>
  )
}

export function StrengthSign({ strength }: { strength: SwingStrength }) {
  const { t } = useTranslation('editor')
  return (
    <span aria-hidden className="text-xs font-semibold">
      {t(`swing.short.${strength}`)}
    </span>
  )
}

const SWING_NOTES = { eighths: '8', sixteenths: '16' } as const satisfies Readonly<
  Record<SwingUnit, TempoUnit>
>

export function SwingSign({ unit }: { unit: SwingUnit }) {
  return (
    <span aria-hidden className="text-lg leading-none">
      <MusicSign sign={{ note: SWING_NOTES[unit] }} />
      <MusicSign sign={{ note: SWING_NOTES[unit] }} />
    </span>
  )
}
