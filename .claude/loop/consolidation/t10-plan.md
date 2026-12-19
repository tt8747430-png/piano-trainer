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
