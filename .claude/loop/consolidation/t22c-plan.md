# T22 c — Listen first

An example block (chords, notes, interval, scale, progression) can be marked `listen`: the lesson shows a Listen
card (play, play again) and hides the notation and keys until "Show"; the learner hears before seeing (ear-first,
Tiny Instrument's `listenExample`). One optional field on those block kinds (lesson schema, Markdoc tag attribute
`listen`, source round trip test, content JSON schema migration written, not applied), one `ListenFirst` wrapper in
`widgets/document` using each block's own sound builder (chordSounds, noteLine, intervalSounds, the progression's),
not a second player. Then add it to the first ear lessons through Texts and translations.
