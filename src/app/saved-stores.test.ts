import { describe, expect, it } from 'vitest'
import { CHORD_SHEETS_STEPS, CHORD_SHEETS_VERSION } from '@/entities/piece/model/chord-sheets-save'
import { DIAGRAM_INVERSIONS_VERSION } from '@/entities/diagram-inversion/model/store'
import { DIAGRAM_INVERSIONS_STEPS } from '@/entities/diagram-inversion/model/steps'
import { LIBRARY_VERSION } from '@/entities/library/model/store'
import { LIBRARY_STEPS } from '@/entities/library/model/steps'
import { NOTIFICATIONS_VERSION } from '@/entities/notification/model/store'
import { PERSONAL_STEPS } from '@/entities/course/model/personal/steps'
import { PERSONAL_VERSION } from '@/entities/course/model/personal/store'
import { PERSONAL_PATTERNS_STEPS } from '@/entities/pattern/model/personal/steps'
import { PATTERNS_VERSION } from '@/entities/pattern/model/personal/store'
import { HISTORY_VERSION } from '@/entities/piece/model/history'
import { HISTORY_STEPS, PIECES_STEPS } from '@/entities/piece/model/steps'
import { PIECES_VERSION } from '@/entities/piece/model/store'
import { PRACTICE_LIBRARY_VERSION } from '@/entities/practice-library/model/store'
import { PRACTICE_LIBRARY_STEPS } from '@/entities/practice-library/model/steps'
import { PROGRESS_VERSION } from '@/entities/progress/model/store'
import { PROGRESS_STEPS } from '@/entities/progress/model/steps'
import { RECORDINGS_VERSION } from '@/entities/recording/model/store'
import { SETTINGS_VERSION } from '@/entities/settings/model/saved-as'
import { SETTINGS_STEPS } from '@/entities/settings/model/steps'
import { TAKES_VERSION } from '@/entities/take/model/store'
import { TAKES_STEPS } from '@/entities/take/model/steps'
import { VIEWS_VERSION } from '@/entities/views/model/store'
import { VIEWS_STEPS } from '@/entities/views/model/steps'
import { VOICINGS_STEPS } from '@/entities/voicing-library/model/steps'
import { VOICINGS_VERSION } from '@/entities/voicing-library/model/store'
import { KEYBOARD_STEPS, KEYBOARD_VERSION } from '@/shared/lib/keyboard-viewport'

interface SavedStore {
  readonly version: number
  readonly steps: Readonly<Record<number, unknown>>
}

const SAVED_STORES: Readonly<Record<string, readonly SavedStore[]>> = {
  '/src/entities/diagram-inversion/model/store.ts': [
    { version: DIAGRAM_INVERSIONS_VERSION, steps: DIAGRAM_INVERSIONS_STEPS },
  ],
  '/src/entities/library/model/store.ts': [{ version: LIBRARY_VERSION, steps: LIBRARY_STEPS }],
  '/src/entities/notification/model/store.ts': [{ version: NOTIFICATIONS_VERSION, steps: {} }],
  '/src/entities/course/model/personal/store.ts': [
    { version: PERSONAL_VERSION, steps: PERSONAL_STEPS },
  ],
  '/src/entities/pattern/model/personal/store.ts': [
    { version: PATTERNS_VERSION, steps: PERSONAL_PATTERNS_STEPS },
  ],
  '/src/entities/piece/model/history.ts': [{ version: HISTORY_VERSION, steps: HISTORY_STEPS }],
  '/src/entities/piece/model/store.ts': [{ version: PIECES_VERSION, steps: PIECES_STEPS }],
  '/src/entities/practice-library/model/store.ts': [
    { version: PRACTICE_LIBRARY_VERSION, steps: PRACTICE_LIBRARY_STEPS },
  ],
  '/src/entities/progress/model/store.ts': [{ version: PROGRESS_VERSION, steps: PROGRESS_STEPS }],
  '/src/entities/recording/model/store.ts': [{ version: RECORDINGS_VERSION, steps: {} }],
  '/src/entities/settings/model/store.ts': [{ version: SETTINGS_VERSION, steps: SETTINGS_STEPS }],
  '/src/entities/take/model/store.ts': [{ version: TAKES_VERSION, steps: TAKES_STEPS }],
  '/src/entities/views/model/store.ts': [{ version: VIEWS_VERSION, steps: VIEWS_STEPS }],
  '/src/entities/voicing-library/model/store.ts': [
    { version: VOICINGS_VERSION, steps: VOICINGS_STEPS },
  ],
  '/src/shared/lib/keyboard-viewport.ts': [{ version: KEYBOARD_VERSION, steps: KEYBOARD_STEPS }],
}

const TAKEN_SAVES: Readonly<Record<string, SavedStore>> = {
  'pt-chord-sheets, read into pt-pieces': {
    version: CHORD_SHEETS_VERSION,
    steps: CHORD_SHEETS_STEPS,
  },
}

const SOURCES = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

const CALL = /createSavedStore(<[^>]*>)?\(/g

const callsIn = (path: string) =>
  path === '/src/shared/lib/saved-store.ts' ? 0 : [...(SOURCES[path] ?? '').matchAll(CALL)].length

describe('every saved store', () => {
  it('is listed here, each of its createSavedStore calls with its version and steps', () => {
    const calling = Object.keys(SOURCES).filter((path) => callsIn(path) > 0)
    expect(calling.length).toBeGreaterThan(10)
    expect(Object.fromEntries(calling.map((path) => [path, callsIn(path)]))).toEqual(
      Object.fromEntries(
        Object.entries(SAVED_STORES).map(([path, stores]) => [path, stores.length]),
      ),
    )
  })

  it('carries a save of every older version forward: a step from each version below its own', () => {
    const missing = [
      ...Object.entries(SAVED_STORES),
      ...Object.entries(TAKEN_SAVES).map(([name, save]) => [name, [save]] as const),
    ].flatMap(([path, stores]) =>
      stores.flatMap(({ version, steps }) =>
        Array.from({ length: version - 1 }, (_, at) => at + 1)
          .filter((from) => typeof steps[from] !== 'function')
          .map((from) => `${path}: no step from version ${from}`),
      ),
    )
    expect(missing).toEqual([])
  })
})
