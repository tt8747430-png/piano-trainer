import { ProgressionField } from '@piano/ui/music'
import { useLocale } from '@piano/ui/lib'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PROGRESSION_NAME_MAX, useProgressionsRepository } from '@/entities/progression-library'
import { ChordsPlayedIn, progressionRow } from '@/features/playback'
import {
  chordPlayed,
  keyFromParam,
  keyParam,
  numeralsParam,
  parseNumerals,
  progressionWithChord,
  type ChurchMode,
  type KeyParam,
  type Midi,
} from '@piano/music'
import { Dialog, Field } from '@piano/ui'
import { suggestedName } from '../model/suggested-name'

export interface KeepStart {
  readonly name: string
  readonly line: string
  readonly example?: true
  readonly key: KeyParam
  readonly mode?: ChurchMode
}

export function SaveProgressionSheet({
  open,
  onOpenChange,
  start,
  editing,
  onKept,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  start: KeepStart
  editing?: string
  onKept: (id: string, key: KeyParam) => void
}) {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const progressions = useProgressionsRepository()
  const [typedName, setTypedName] = useState(start.name === '' ? null : start.name)
  const [line, setLine] = useState({ p: start.line, key: start.key, from: start.key })
  const [unread, setUnread] = useState<'empty' | 'wrong'>()
  const [example, setExample] = useState(start.example === true)
  const { mode } = start
  const name =
    typedName ??
    (example || unread ? '' : suggestedName(line.p, keyFromParam(line.key).minor, locale))
  const chords = useMemo(
    () =>
      example
        ? []
        : progressionRow(parseNumerals(line.p) ?? [], keyFromParam(line.key), 'triads', { mode }),
    [example, line, mode],
  )
  const write = (keys: readonly Midi[]): boolean => {
    if (unread === 'wrong') return true
    const key = keyFromParam(line.key)
    const chord = chordPlayed(keys, key)
    const read =
      chord &&
      progressionWithChord(example ? '' : line.p, key, chord, {
        from: keyFromParam(line.from),
        mode,
      })
    if (!read) return false
    setLine({ ...line, p: numeralsParam(read.numerals), key: keyParam(read.key) })
    setExample(false)
    setUnread(undefined)
    return true
  }
  const takeBack = () => {
    const left = (parseNumerals(line.p) ?? []).slice(0, -1)
    setLine({ ...line, p: numeralsParam(left) })
    setUnread(left.length > 0 ? undefined : 'empty')
  }
  const change = {
    line: line.p,
    minor: keyFromParam(line.key).minor,
    ...(start.mode ? { mode: start.mode } : {}),
  }
  const changed = (id: string): string | null => {
    const progression = progressions.item(id)
    const edits = progressions.editing(id)
    if (!progression || !edits) return null
    return edits.save(id, { ...change, name: { ...progression.name, [locale]: name } }) ? id : null
  }
  const keep = () => {
    if (unread) return
    const kept = editing
      ? changed(editing)
      : (progressions.making?.create({ ...change, name }) ?? null)
    if (!kept) return
    onOpenChange(false)
    onKept(kept, line.key)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t(editing ? 'progressions.personal.edit' : 'progressions.personal.new')}
      submit={{
        label: t(editing ? 'progressions.personal.save' : 'progressions.personal.create'),
        onSubmit: keep,
        reason: name.trim() === '' ? t('common:notYet.name') : undefined,
      }}
    >
      <Field
        holds="name"
        label={t('progressions.personal.name')}
        value={name}
        maxLength={PROGRESSION_NAME_MAX}
        onChange={setTypedName}
      />
      <ChordsPlayedIn
        on={open}
        chords={chords}
        musicKey={keyFromParam(line.key)}
        onChord={write}
        onTakeBack={takeBack}
      />
      <ProgressionField
        progression={line.p}
        musicKey={keyFromParam(line.key)}
        inMode={start.mode !== undefined}
        onChange={(p, key) => {
          setLine({ p, key: keyParam(key), from: keyParam(key) })
          setExample(false)
        }}
        onUnread={(next) => {
          setUnread(next)
          if (next === 'empty') setLine({ ...line, p: '' })
        }}
      />
    </Dialog>
  )
}
