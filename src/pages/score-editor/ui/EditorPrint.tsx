import { useMemo } from 'react'
import { fullLayout, notationStyleOf, useStaffNames } from '@/entities/piece'
import { PageTextStyle } from '@/shared/ui'
import {
  MusicFontShown,
  NotationStyleShown,
  ChordPrintStyle,
  LabelShiftsShown,
  ChordsBetween,
  TempoLookShown,
  TranslatedVerses,
  NO_LABEL_SHIFTS,
} from '@/shared/ui/score'
import { useHeadings } from '@/widgets/score-sheet'
import { SongPrint } from '@/widgets/song-print'
import { arrangeDraft } from '../model/arrange-draft'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

export function EditorPrint({ onDone }: { onDone: () => void }) {
  const { meta, view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const staffNames = useStaffNames(draft.staves)
  const headings = useHeadings(draft)
  const layout = fullLayout(draft.layout)
  return (
    <PageTextStyle value={layout.text}>
      <MusicFontShown value={fullLayout(draft.layout).font}>
        <NotationStyleShown value={notationStyleOf(draft.layout)}>
          <ChordPrintStyle value={layout.chordPrint}>
            <LabelShiftsShown value={draft.layout?.labelShifts ?? NO_LABEL_SHIFTS}>
              <ChordsBetween value={fullLayout(draft.layout).chordPlace === 'between'}>
                <TempoLookShown value={fullLayout(draft.layout).tempoLook}>
                  <TranslatedVerses value={fullLayout(draft.layout).translations}>
                    <SongPrint
                      view="sheet"
                      title={meta.title}
                      performance={performance}
                      headings={headings}
                      tempo={draft.tempo}
                      sheet={{
                        view: {
                          chordNames: view.chordNames,
                          lyrics: view.lyrics,
                          hidden: view.hidden,
                        },
                        piano: !draft.leadSheet,
                        staffNames,
                        fingers: view.fingers,
                        names: false,
                        positions: false,
                      }}
                      onDone={onDone}
                    />
                  </TranslatedVerses>
                </TempoLookShown>
              </ChordsBetween>
            </LabelShiftsShown>
          </ChordPrintStyle>
        </NotationStyleShown>
      </MusicFontShown>
    </PageTextStyle>
  )
}
