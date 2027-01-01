import { useReportError } from '@piano/ui/lib'
import { useCreditSidesOf, type ScoreCreditLines } from '@piano/ui/music'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type BarSpan,
  useLayoutWords,
  useSheetHeadingsOf,
  type LayoutRef,
  type PieceMusic,
} from '@/entities/piece'
import { selectPractice, selectScoreView, useSettingsStoreApi } from '@/entities/settings'
import { say, sayWhile } from '@piano/ui'
import {
  bareCredits,
  exportBars,
  exportGraphics,
  type GraphicsFormat,
  type GraphicsNames,
} from '../model/export-graphics'
import { writeFile } from '../model/write-file'

const SAID = {
  pdf: {
    making: 'songs:export.makingPdf',
    done: 'songs:export.saidPdf',
    failed: 'songs:export.pdfFailed',
  },
  parts: {
    making: 'songs:export.makingParts',
    done: 'songs:export.saidParts',
    failed: 'songs:export.partsFailed',
  },
  twoUp: {
    making: 'songs:export.makingPdf',
    done: 'songs:export.saidTwoUp',
    failed: 'songs:export.pdfFailed',
  },
  booklet: {
    making: 'songs:export.makingPdf',
    done: 'songs:export.saidBooklet',
    failed: 'songs:export.pdfFailed',
  },
  svg: {
    making: 'songs:export.makingGraphics',
    done: 'songs:export.saidGraphics',
    failed: 'songs:export.graphicsFailed',
  },
  png: {
    making: 'songs:export.makingImage',
    done: 'songs:export.saidImage',
    failed: 'songs:export.imageFailed',
  },
} as const satisfies Record<GraphicsFormat, Record<'making' | 'done' | 'failed', string>>

export function useGraphicsExport(): (
  music: PieceMusic,
  names: Omit<
    GraphicsNames,
    'piano' | 'pianoShort' | 'credits' | 'bareCredits' | 'files' | 'words' | 'headingsOf' | 'shown'
  > & {
    readonly credits: ScoreCreditLines
  },
  format: GraphicsFormat,
  ref?: LayoutRef,
  bars?: BarSpan,
) => () => Promise<void> {
  const { t } = useTranslation(['songs', 'music', 'common'])
  const report = useReportError()
  const making = useRef(false)
  const creditSides = useCreditSidesOf()
  const words = useLayoutWords()
  const headingsOf = useSheetHeadingsOf()
  const settings = useSettingsStoreApi()
  return (music, names, format, ref, bars) =>
    async function make() {
      if (making.current) return
      making.current = true
      const said = SAID[format]
      sayWhile(t(said.making))
      const view = selectScoreView(settings.getState())
      const pageNames: GraphicsNames = {
        ...names,
        piano: t('music:sheet.staves.piano'),
        pianoShort: t('music:sheet.staves.pianoShort'),
        credits: creditSides(names.credits),
        bareCredits: bareCredits(names.credits),
        words,
        headingsOf,
        shown: {
          chordSymbols: view.chordSymbols,
          lyrics: view.lyrics,
          fingers: selectPractice(settings.getState()).fingerNumbers,
        },
        files: {
          part: (title, part) => t('songs:export.files.part', { title, part }),
          parts: (title) => t('songs:export.files.parts', { title }),
          booklet: (title) => t('songs:export.files.booklet', { title }),
          twoUp: (title) => t('songs:export.files.twoUp', { title }),
        },
      }
      await writeFile(
        () =>
          bars
            ? exportBars(music, pageNames, bars, ref)
            : exportGraphics(music, pageNames, format, ref),
        {
          written: () => say(t(said.done)),
          failed: (error) => {
            report(error, window.location.pathname)
            say(t(said.failed), { label: t('common:errors.retry'), onClick: () => void make() })
          },
        },
      )
      making.current = false
    }
}
