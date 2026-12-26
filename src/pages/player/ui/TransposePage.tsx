import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { asChartPiece, isDegreePiece, pieceKey, type Piece, readDraft } from '@/entities/piece'
import { firstSystem, transpose } from '@/features/edit-score'
import {
  noteParam,
  transposedKey,
  transposition,
  type NoteParam,
  type SpelledNote,
} from '@/shared/lib/music'
import { Button } from '@/shared/ui/primitives/button'
import { TransposeFields } from '@/widgets/player'
import { PreviewSystem } from '@/widgets/score-view'

interface TransposeChange {
  transpose?: number
  tonic?: NoteParam | undefined
  tkey?: false | undefined
  tchords?: false | undefined
}

export function TransposePage({
  piece,
  tonic,
  signature,
  chordSymbols,
  onChange,
}: {
  piece: Piece
  tonic: SpelledNote
  signature: boolean
  chordSymbols: boolean
  onChange: (change: TransposeChange) => void
}) {
  const { t } = useTranslation(['player', 'editor'])
  const own = pieceKey(piece)
  const played = transposition(own.tonic, tonic)
  const [by, setBy] = useState(played)
  const [applies, setApplies] = useState({ key: signature, chords: chordSymbols })
  const written = useMemo(
    () => readDraft(isDegreePiece(piece) ? asChartPiece(piece) : piece),
    [piece],
  )
  const preview = useMemo(
    () => firstSystem(transpose(written, by, applies, tonic)),
    [written, by, applies, tonic],
  )
  const kept = by === played ? tonic : undefined
  const changed = by !== played || applies.key !== signature || applies.chords !== chordSymbols
  const apply = () => {
    onChange({
      transpose: by,
      tonic: kept && noteParam(kept),
      tkey: applies.key ? undefined : false,
      tchords: applies.chords ? undefined : false,
    })
  }
  return (
    <div className="flex flex-col gap-4">
      <TransposeFields
        landing={transposedKey(own, by, tonic)}
        by={by}
        home={t(`transpose.own.${piece.kind}`)}
        onBy={setBy}
        signature={applies.key}
        chordSymbols={applies.chords}
        onSignature={(on) => setApplies({ ...applies, key: on })}
        onChordSymbols={(on) => setApplies({ ...applies, chords: on })}
      />
      {preview ? <PreviewSystem draft={preview} /> : null}
      <Button disabled={!changed} onClick={apply}>
        {t('editor:transpose.apply')}
      </Button>
    </div>
  )
}
