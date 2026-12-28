import { CHORD_RANGES } from '@piano/ui/lib'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  selectChords,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { selectVoicings, useVoicings } from '@/entities/voicing-library'
import { useMidiSummary, PianoSheet, useFoldKeys } from '@/features/playback'
import { setChords, setScoreView } from '@/features/preferences'
import { useSetSearch } from '@/shared/lib'
import { Group, IconButton, Row, KeysIcon, BackButton, ScreenHeader } from '@piano/ui'
import { ChordExplorer, framedChord, RANGE_WHITES, type ChordView } from '@/widgets/explorer'
import { LearningStepHeader } from '@/widgets/document'

export function ChordsPage() {
  const { t } = useTranslation(['practice', 'player'])
  const { step, ...chord } = useSearch({ from: '/shell/practice/chords' })
  const onChange = useSetSearch<ChordView>()
  const { folded, fold } = useFoldKeys()
  const { hands } = useSettings(selectScoreView)
  const { labels, range, rangeFrom, handsOnKeys } = useSettings(selectChords)
  const framed = framedChord(chord, range, rangeFrom)
  const settings = useSettingsStoreApi()
  const midi = useMidiSummary()
  const voicings = useVoicings(selectVoicings)
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.chords')}
        back={<BackButton />}
        tools={
          <PianoSheet
            midi={midi}
            keys={!folded}
            hands={hands}
            onKeys={(shown) => fold(!shown)}
            onHands={(shown) => setScoreView(settings, { hands: shown })}
            labels={{ value: labels, onChange: (next) => setChords(settings, { labels: next }) }}
            stage={{
              handsOnKeys,
              onHandsOnKeys: (shown) => setChords(settings, { handsOnKeys: shown }),
            }}
            range={{
              value: range,
              options: CHORD_RANGES.map((each) => ({
                value: each,
                label: t(`player:pianoSheet.ranges.${each}`),
              })),
              low: framed.low,
              high: framed.high,
              onChange: (next) =>
                setChords(
                  settings,
                  next === 'chord' ? { range: next, rangeFrom: null } : { range: next },
                ),
              move: {
                whites: RANGE_WHITES[range === 'chord' ? 'two' : range],
                onMove: (from) =>
                  setChords(settings, {
                    range: range === 'chord' ? 'two' : range,
                    rangeFrom: from,
                  }),
              },
            }}
            trigger={
              <IconButton
                label={t('player:pianoSheet.title')}
                icon={KeysIcon}
                aria-haspopup="dialog"
              />
            }
          />
        }
      />
      {step ? <LearningStepHeader step={step} /> : null}
      <ChordExplorer chord={chord} onChange={onChange} />
      <div className="md:mx-auto md:w-full md:max-w-[55rem]">
        <Group>
          <Row
            as="link"
            title={t('voicings.open')}
            value={String(voicings.length)}
            render={<Link to="/practice/chords/voicings" />}
          />
        </Group>
      </div>
    </div>
  )
}
