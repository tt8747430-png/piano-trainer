import { ProgressionField } from '@piano/ui/music'
import { useLocale } from '@piano/ui/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PROGRESSION_NAME_MAX, useProgressionsRepository } from '@/entities/progression-library'
import { isMidiConnected, useMidiChord, useMidiConnection } from '@/features/playback'
import {
  chordPlayed,
  keyFromParam,
  keyParam,
  numeralsParam,
  progressionWithChord,
  type ChurchMode,
  type KeyParam,
} from '@piano/music'
import { Dialog, Field } from '@piano/ui'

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
  const [name, setName] = useState(start.name)
  const [line, setLine] = useState({ p: start.line, key: start.key })
  const [unread, setUnread] = useState<'empty' | 'wrong'>()
  const [example, setExample] = useState(start.example === true)
  const connected = isMidiConnected(useMidiConnection().connection)
  useMidiChord((keys) => {
    const key = keyFromParam(line.key)
    const chord = open && unread !== 'wrong' ? chordPlayed(keys, key) : undefined
    const read = chord && progressionWithChord(example ? '' : line.p, key, chord, start.mode)
    if (!read) return
    setLine({ p: numeralsParam(read.numerals), key: keyParam(read.key) })
    setExample(false)
    setUnread(undefined)
  })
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
        onChange={setName}
      />
      <ProgressionField
        progression={line.p}
        musicKey={keyFromParam(line.key)}
        inMode={start.mode !== undefined}
        onChange={(p, key) => {
          setLine({ p, key: keyParam(key) })
          setExample(false)
        }}
        onUnread={(next) => {
          setUnread(next)
          if (next === 'empty') setLine({ p: '', key: line.key })
        }}
      />
      {connected ? (
        <p className="text-sm text-muted-foreground">{t('progressions.personal.playIt')}</p>
      ) : null}
    </Dialog>
  )
}
