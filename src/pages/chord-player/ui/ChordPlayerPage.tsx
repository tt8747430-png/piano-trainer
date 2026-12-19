import { useTranslation } from 'react-i18next'
import { SHEET_NAME_MAX } from '@/entities/chord-sheet'
import { ShareChordSheet } from '@/features/share'
import { NewSheet } from '@/shared/ui'
import { ChordPlayer, type ChordSheetMusic, type ChordSheetPrint } from '@/widgets/player'
import { SheetMusic, SongPrint, type SheetViewChoice } from '@/widgets/score-view'
import { useChordPlayerPage } from '../model/use-chord-player-page'

const LINES: SheetViewChoice = {
  layout: 'lines',
  chordSymbols: true,
  lyrics: false,
  hidden: [],
}

const NO_LOOP = () => undefined

const sheetMusic = (shown: ChordSheetMusic) => (
  <SheetMusic
    view={LINES}
    title=""
    loop={null}
    fingers={false}
    names={false}
    positions={false}
    muted={undefined}
    onLoopChange={NO_LOOP}
    {...shown}
  />
)

const songPrint = (printed: ChordSheetPrint) => <SongPrint view="grid" {...printed} />

export function ChordPlayerPage() {
  const { t } = useTranslation('practice')
  const page = useChordPlayerPage()
  const { hand } = page
  return (
    <>
      {hand ? (
        <ChordPlayer
          hand={hand}
          sheetId={page.sheetId}
          name={page.name}
          routes={page.routes}
          panel={page.panel}
          onPanel={page.setPanel}
          keysShown={page.keysShown}
          onKeys={page.setKeysShown}
          show={page.show}
          onShow={page.setShow}
          onNew={page.startNew}
          onSaveAs={page.startSaving}
          onShare={page.share}
          sheetMusic={sheetMusic}
          songPrint={songPrint}
        />
      ) : null}
      {page.saved ? (
        <ShareChordSheet open={page.sharing} onOpenChange={page.setSharing} sheet={page.saved} />
      ) : null}
      <NewSheet
        open={page.saving !== null}
        onOpenChange={(open) => (open ? page.startSaving() : page.closeSaving())}
        title={t('chordPlayer.save.title')}
        nameLabel={t('chordPlayer.save.name')}
        name={page.saving ?? ''}
        maxLength={SHEET_NAME_MAX}
        onName={page.setSaving}
        createLabel={t(
          page.shareAfterSave ? 'chordPlayer.save.andShare' : 'chordPlayer.save.create',
        )}
        onCreate={() => page.saveAs(page.saving ?? '')}
      />
    </>
  )
}
