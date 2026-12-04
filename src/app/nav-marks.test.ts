import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = resolve(import.meta.dirname, '..')

const MARKS = ['ChevronRight', 'ChevronLeft', 'ArrowLeft', 'ArrowRight']

const ALLOWED = [
  'shared/ui/NavMarks.tsx',
  'shared/ui/BackButton.tsx',
  'shared/ui/ShowAll.tsx',
  'widgets/lesson-view/ui/LessonView.tsx',
  'widgets/practice-days/ui/PracticeCalendar.tsx',
  'shared/ui/LoopGrip.tsx',
  'pages/player/ui/ExercisePlayerPage.tsx',
  'widgets/run-results/ui/RunResults.tsx',
  'widgets/scale-explorer/ui/KeyFifths.tsx',
  'widgets/chord-explorer/ui/NextChordSheet.tsx',
  'widgets/song-library/ui/FolderRow.tsx',
  'widgets/curriculum/ui/OwnLibrary.tsx',
  'widgets/player-setup/ui/PatternFoldCard.tsx',
  'widgets/settings-screen/ui/SettingsScreen.tsx',
  'shared/ui/PhoneBand.tsx',
  'shared/ui/PhonePage.tsx',
  'widgets/chord-player/ui/PhoneMenu.tsx',
  'widgets/settings-screen/ui/SettingsNav.tsx',
]

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return sources(path)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : []
  })
}

describe('one set of navigation marks (R23, A16)', () => {
  it('draws ‹ › ← → only in the shared marks and the controls that move', () => {
    const strays = sources(SRC)
      .map((path) => ({ path: relative(SRC, path), text: readFileSync(path, 'utf8') }))
      .filter(({ text }) => {
        const icons = /import\s*\{([^}]*)\}\s*from\s*'lucide-react'/.exec(text)?.[1] ?? ''
        return icons.split(',').some((name) => MARKS.includes(name.trim()))
      })
      .map(({ path }) => path)
      .filter((path) => !ALLOWED.includes(path))
    expect(strays).toEqual([])
  })

  it('keeps no allowance that has gone', () => {
    const gone = ALLOWED.filter((path) => {
      const text = readFileSync(join(SRC, path), 'utf8')
      return !MARKS.some((mark) => new RegExp(`\\b${mark}\\b`).test(text))
    })
    expect(gone).toEqual([])
  })
})
