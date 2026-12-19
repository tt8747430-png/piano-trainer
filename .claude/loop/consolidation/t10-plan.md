# T10: recording sync by bar, several recordings per song, playback values as data (plan, written 2026-12-19, before code)

## How the reference apps do it

- **Flat** (research/flat/FLAT_PLAYER_AND_PIANO.md §1.12 and the engine table):
  - A score has several audio recordings ("Audio recordings", "Manage recordings"): YouTube, SoundCloud, Vimeo, an
    uploaded MP3 or an external source.
  - "Use as default audio source" picks the one that plays.
  - Each recording is synced to the score by **sync points of bar and timing**.
  - Speed maps to `HTMLMediaElement.playbackRate`, and the "AlternativePlayer" plays synced media against the
    score.
- **Dorico** syncs video by a start offset and hit points. **Sibelius** syncs video by a start offset. Neither maps
  audio bar by bar.
- **Metronaut** (research/metronaut/PRACTICE_AND_SCORE_FOLLOWING.md) follows the score by its timing map. Treat it as
  weaker evidence.

## Today

- `ChartPiece.recording?: Recording { src, start, tempo, tuning? }` (`shared/lib/schedule/recording.ts`): one
  recording per song, synced by a start time and one fixed tempo. A rubato or tempo-changing performance drifts.
- Playback values (the velocity scale, swing ratios, legato, hairpin spread, una corda) are constants in
  `shared/lib/schedule/marks.ts` and its `data/playback.json`.

## End shape

```ts
interface SyncPoint {
  readonly bar: number
  readonly beat?: number
  readonly at: number
} // seconds in the recording
interface Recording {
  readonly id: string
  readonly name?: string
  readonly src: string
  readonly sync: readonly SyncPoint[] // at least one; between points, time is linear (Flat's bar + timing)
  readonly tuning?: number
}
// song: recordings?: readonly Recording[]; defaultRecording?: string (Flat's "Use as default audio source")
```

- **Time between two sync points** is linear, so the score's beats map to recording seconds piecewise.
- **Before the first point** the song's tempo is used; after the last point, the tempo between the last two points.
- **The player's tempo slider** scales `playbackRate`, as Flat does.
- **Playback values as data:** `playback.json` becomes the song's playback options. This mirrors Dorico's
  Playback Options (research/dorico/options/PLAYBACK_OPTIONS.md: dynamics, swing, legato, humanize):
  - The values stay defaults; a song can override them under `notation`'s sibling `playback?`.
  - The editor shows them in a Playback options panel, grouped as Dorico groups them.

## Behaviour

- **Recordings sheet:** add, rename, delete, choose the default.
- **Sync mode:** tap the beat on each bar while the recording plays, or drag a bar's marker on the waveform. Each
  tap or drag sets a sync point; Reset sync clears them.
- **Practice and following:** loops, the cursor and scoring follow the synced map, so a rubato recording follows
  bar by bar.

## Step

pt-pieces +1 and pt-history +1:

- `recording` becomes `recordings: [{ id: 'r1', src, sync: [{ bar: 1, beat: 0, at: start }], tuning }]`.
- That one point plus the song's tempo reproduces today's timing exactly.
- `defaultRecording` is 'r1'.

Proof: the recording schedule is identical for every catalog song with a recording.

## T10 done (2026-12-20)

**Built**

- **Song data:** `recordings?: Recording[]` and `defaultRecording?` on a song, with
  `Recording { id, name?, src, sync: SyncPoint[], tuning? }` and `SyncPoint { bar, beat?, at }`.
  - `bar` is the played bar, counted from 1, with repeats unfolded as the player plays them.
  - `beat` is in quarter beats from the barline.
  - Content rows hold `file` in place of `src`.
  - The schema checks that ids are unique and that the default is one of them.
- **Sync map** (`shared/lib/schedule/recording.ts`):
  - `syncMarks` places the points on ticks and drops any point that goes backward.
  - `syncMap` is linear between two points.
  - Before the first point it runs at the song's tempo; after the last, at the pace of the last two.
  - `recordingPlay` returns legs `{ at, offset, rate }`, one per change of pace. The player's tempo scales the rate.
  - The recording player schedules each leg on Signalsmith's time map.
- **Player:** plays `playedRecording(piece)`, the default recording or else the first.
- **Listener's offset:** the nudge is now kept per recording as `recordingOffsets[piece][recording]`; it was
  `recordingSync[piece]`. Code renamed to match: `offsetRecording`, `selectRecordingOffset`, `RECORDING_OFFSET`.

**Saved data**

- **pt-pieces 44→45** (`offsetsPerRecording`): `recordingSync: { piece: ms }` becomes
  `recordingOffsets: { piece: { r1: ms } }`. The old save is kept under `pt-pieces.v44`.
  - Step 43→44 is `unchangedSave` in this branch, a placeholder for T9's step. Take T9's step for key 43 when its
    branch merges.
- **pt-history:** no step. Moments hold `PieceMusic`, which never carries a recording.

**Content**

- **Schema migration** `20261220030000_content_schemas_recordings.sql`: generated, not applied.
- **Content migration** `20261220030100_content_recordings.sql`: not applied.
  - It moves `romashki`, the one catalog song with a recording (start 3.26, tempo 73, song 72).
  - New sync: `[{ bar 1, at 3.26 }, { bar 1, beat 1, at 3.26 + 60/73 }]`.
  - It applies only if the row's version is still `22a590321853c9a2`.
  - Rollback batch: `t10-recordings`. A final check stops the migration if any piece still has `recording`.
- **Backup:** piano-data `archive/backups/database/2026-12-20-recordings/`.
- The pulled snapshot holds the old `recording` until the migrations are applied and the content is pulled again.

**Proof**

- Every pass of romashki gives the same schedule as the old start-and-tempo formula, to 1e-9 s, in one leg at the
  old rate. Checked: every bar as a start × tempos 40, 72, 73, 100 and 140 × lead-ins 0, 1, 2.5 and 8 s, 360
  passes in all.
- `recording.test.ts` covers:
  - before the first point, between points, after the last;
  - a single point;
  - a beat inside a bar;
  - points that cannot be placed;
  - the old timing kept, with one point and with two;
  - rubato legs, the tempo slider, and the offset.
- `recording-player.test.ts` covers both legs scheduled, and joining a play inside the leg it has reached.
- `recordings-step.test.ts` covers the step, the save read forward, and the default recording.

**Not done** (needs recordings to become editable song data, and an upload path for audio)

- The editor's Recordings sheet: add, rename, delete, choose the default.
- Sync mode: tap each bar, or drag a bar's marker on a waveform; Reset sync.
- A listener's choice between several recordings in the player. It plays the default; no catalog song has two.
- Loops, the cursor and scoring follow the score's own time. The recording follows them; they do not follow the
  recording's map. The score side of the map stays linear at the pass tempo, as before: tempo marks and rubato
  warp are not applied to the recording.
