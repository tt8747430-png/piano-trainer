export const player = {
  // The bar's button that shows or hides the piano keys under the music (R29, Flat's).
  setup: 'Setup',
  // A run's own view (the run boards): where it stands, its floating acts and its Setup's Start.
  run: {
    chord: 'Chord {{at}} of {{of}}',
    key: 'Key {{at}} of {{of}}',
    transport: 'Setup, play and tempo',
    tempo: 'Tempo',
    play: 'Play',
    start: 'Start',
    slower: 'Slower',
    faster: 'Faster',
  },
  // The bar's More (ADR 0108, 0107): a piece's information and its sections as sheets, Share as the
  // song page's, Print, the music as a MIDI file (with a recording, at a fixed tempo or time aligned
  // to it).
  more: 'More',
  sections: {
    title: 'Sections',
  },
  print: 'Print',
  // The Player's views of the music (ADR 0108), Pick your view's (R29); each names its own part of the
  // screen.
  // The menu beside the song's head in the Player's settings, named as the View menu is.
  songMenu: 'Song',
  views: {
    title: 'Views',
    options: '{{view}} options',
    onThePage: 'On the page',
    backToPlayhead: 'Back to the music',
    pick: 'Pick your view',
    done: 'Done',
    short: { sheet: 'Sheet', grid: 'Grid', diagrams: 'Diagrams', lyrics: 'Lyrics' },
    label: 'Show the music as',
    sheet: 'Sheet music',
    lyrics: 'Chords over lyrics',
    diagrams: 'Diagrams',
    grid: 'Grid',
    // The tools row's View, named by the view shown (ADR 0108).
    shown: 'View: {{view}}',
    // Each view's options, as the View panel names them (ADR 0108).
    beatStrip: 'Beat strip',
    lyricsLine: 'Lyrics line',
    chordDiagrams: 'Chord diagrams',
    textSize: { label: 'Text size', small: 'Small', medium: 'Medium', large: 'Large' },
    // Why the words' switch is greyed (ADR 0108).
    noWords: 'The music has no words',
    barsPerRow: 'Bars per row',
    bars_one: '{{count}} bar',
    bars_other: '{{count}} bars',
  },
  // The row of tools under the Player's bar (ADR 0108), as a screen reader names it.
  foot: { label: 'Practice tools' },
  version: {
    change: 'Change version',
    title: 'Version',
    label: 'Version',
    of: 'Version: {{level}}',
    arrangement: 'Arrangement',
    whatYouPlay: 'What you play',
    scoring: 'Scoring',
    group: { own: 'Your version', solo: 'Piano solo', voice: 'Piano and voice' },
    level: { original: 'Original', simple: 'Simplified', easy: 'Easy' },
    difficulty: 'Difficulty {{n}} of 3',
    levels: 'Level',
    alreadySimple: 'Its chords are already simple',
  },
  tuner: {
    title: 'Tuner',
    note: 'Note heard',
    cents: 'Cents off',
    listening: 'Play or sing a note',
    inTune: 'In tune',
    flat_one: '{{count}} cent flat',
    flat_other: '{{count}} cents flat',
    sharp_one: '{{count}} cent sharp',
    sharp_other: '{{count}} cents sharp',
    noMicrophone: 'No microphone',
    denied: 'Allow the microphone in the browser to use the tuner.',
    retry: 'Try again',
    a4: 'A4',
    hz: '{{hz}} Hz',
    waiting: 'Listening',
    lower: 'Lower A4',
    higher: 'Higher A4',
  },
  annotate: {
    label: 'Annotate',
    bar: 'Annotations',
    staff: 'Staff',
    upper: 'Upper',
    lower: 'Lower',
    add: 'Add',
    clear: 'Clear the marks here',
    done: 'Done',
    kind: {
      text: 'Text',
      fingering: 'Fingering',
      dynamic: 'Dynamic',
      breath: 'Breath mark',
      pause: 'Pause',
      circle: 'Circle',
    },
  },
  // The modes at the learner's own pace, in the transport's Pace (R36, flowkey's).
  modes: {
    wait: { name: 'Wait mode', line: 'The music waits for the right notes.' },
  },
  tools: 'Tools',
  // The tools row's Transpose (ADR 0105): the key the music is in, moved a semitone at a time.
  transpose: {
    name: 'Transpose',
    title: 'Transpose',
    of: 'Transpose: {{key}}',
    moved: 'Transpose: {{key}}, {{by}}',
    down: 'Down a semitone',
    up: 'Up a semitone',
    own: { song: 'The song’s key', study: 'The study’s key' },
    // How far the music moves, signed: «+2 semitones».
    semitones_one: '{{by}} semitone',
    semitones_other: '{{by}} semitones',
    reset: 'Reset',
    // Dorico's and MuseScore's names for them, the same in the Player and the editor (R29 T).
    signature: 'Transpose key signature',
    signatureInfo:
      'The key signature moves with the notes. Off, it stays as written and the moved notes take accidentals.',
    chordSymbols: 'Transpose chord symbols',
    chordSymbolsInfo:
      'The chord symbols move with the notes. Off, they stay as written, as with a capo; the chords still sound moved.',
  },
  // The tools row's Simplify (ADR 0105, Chordify's): every chord its plain triad.
  simplify: {
    chordSize: 'The Simplified version plays every chord as its triad.',
  },
  /** The Diagrams view's chord to come, where none sounds yet: a pickup, a bar of no chord. */
  nextChord: 'Next: {{symbol}}',
  diagramsRow: 'Chords, one at a time',
  noChordShort: 'N.C.',
  /** A line of Chords over lyrics, by its bars: a tap takes the Player there. */
  line: {
    one: 'Bar {{n}}',
    many: 'Bars {{first}}–{{last}}',
    // A line of chords alone played again straight after itself, shown once (ADR 0108).
    times: '×{{n}}',
    played_one: 'Played {{count}} time',
    played_other: 'Played {{count}} times',
  },
  key: 'Key',
  root: 'Root',
  walk: { title: 'Walk the chords in {{scale}}' },
  progression: { title: '{{numerals}} in {{key}}' },
  chromatic: { title: 'Chromatically: {{chords}}', fifths: 'Circle of fifths: {{chords}}' },
  qualities: 'Chord types',
  direction: 'Direction',
  directions: { up: 'Up', down: 'Down', both: 'Up and down', fifths: 'Circle of fifths' },
  tempo: 'Tempo',
  hands: 'Hands',
  handsOf: 'Parts: {{hands}}',
  // The foot's Parts (loop round 24, the board's): each hand, whether the learner plays it, how loud
  // the app plays it otherwise, and Dim on its staff.
  parts: {
    title: 'Parts',
    play: '{{hand}}: you play it',
    volume: '{{hand}}, volume',
    dim: 'Dim',
  },
  pattern: 'Pattern',
  // The Setup's section of what a chord chart's hands play (A35): the pattern, the position, swing.
  accompaniment: 'Accompaniment from the chords',
  fromChart: 'From the chart',
  rh: 'Right hand',
  lh: 'Left hand',
  ownFigure: 'The pattern’s own',
  /** A changed hand's way back. */
  ownFigureOf: '{{hand}}: back to the pattern’s own',
  changed: { lh: 'Left hand changed', rh: 'Right hand changed', both: 'Both hands changed' },
  // What a pattern is, and what choosing a hand's part does (ADR 0115).
  patternAbout:
    'A pattern is what your two hands play together, each its own part. Choose a hand to change its part alone: the music changes at once, and the pattern becomes your own mix. Back to the pattern brings its own parts back.',
  yourMix: '{{pattern}}, your mix',
  yourPart: 'Your choice',
  backToPattern: 'Back to the pattern',
  // The Setup's first section (A35, Flat's Audio playback): each track, played and shown or not.
  staves: {
    title: 'Staves',
    about:
      'Which staves play, which the score shows and how loud each plays, each by its name, the song’s recording as a track of its own.',
    all: 'All playing',
    none: 'None playing',
    play: 'Play',
    show: 'Show',
    playOf: 'Play {{track}}',
    volumeOf: '{{track}} volume',
    // A recording moved against the music where a device hears it off the notes (R34).
    sync: 'Sync',
    inTime: 'In time',
    earlierBy: '{{ms}} ms earlier',
    laterBy: '{{ms}} ms later',
    earlier: 'Earlier',
    later: 'Later',
    showOf: 'Show {{track}}',
  },
  playing: 'How it plays',
  // The Player's settings page (B7): how it always plays, every song's.
  clef: {
    label: 'Clef',
    info: 'Read a song written on one staff in the clef you know best. The notes stay the same; only where they sit on the staff changes.',
    written: 'Original',
    treble: 'Treble',
    bass: 'Bass',
    examples: {
      written: 'The clef the song is written in',
      treble: '𝄞 Middle C on a line below the staff',
      bass: '𝄢 Middle C on a line above the staff',
    },
  },
  summary: {
    list: 'Chords to show',
    inSong: 'In this song',
    inOrder: 'In order',
    times_one: '×{{count}}',
    times_other: '×{{count}}',
    places: 'Where {{chord}} is',
    bar: 'Bar {{bar}}',
  },
  settingsPage: {
    open: 'Player settings',
    whilePlaying: 'While you play',
    songGroup: 'This song',
    shareGroup: 'Share',
    metronome: 'Metronome sound and beats',
    speed: 'Playback speed',
    speedStepInfo:
      'The tempo increase after each clean pass while speed training works up to the song’s tempo.',
    speedStepDetail: 'Tempo increase after each clean pass.',
    accompaniment: 'Accompaniment',
    playback: 'Playback',
    display: 'Score view',
    countdown: {
      label: 'Count-in',
      detail: 'A bar counted before the music begins.',
      info: 'Audible: one bar of clicks, its beats counted on screen. Silent: counted on screen only. Off: the music begins at once.',
      none: 'Off',
      audible: 'Audible',
      visual: 'Silent',
    },
    keys: 'Show the keyboard',
  },
  /** The hands at the keys (R36): a piano seen from the seat, two hands playing the music on it. */
  handsAtKeys: {
    label: 'Hands at the keys',
    description:
      'A piano seen from the seat. Two hands play the music, each note pressed by its finger.',
    loading: 'Getting the hands ready…',
    unsupported: 'This device can’t draw the hands.',
    failed: 'The hands didn’t load.',
    showKeys: 'Show the keys',
    retry: 'Try again',
  },
  /** The picker's way to the Patterns page, where they are explained, starred, hidden and made. */
  allPatterns: 'All patterns',
  ownPattern: 'Make your own pattern',
  /** The Pattern sheet (the Accompaniment library's shape): its search, folds, rows and filters. */
  patternSheet: {
    search: 'Search patterns',
    closeAll: 'Close all',
    openAll: 'Open all',
    az: 'A–Z',
    ungraded: 'Not graded',
    noMatch: 'No patterns match',
    listen: 'Listen to {{name}}',
    stop: 'Stop {{name}}',
    reset: 'Reset',
  },
  /** Under a pattern that plays its own shapes, the hand's position is faded. */
  inversion: { own: 'This pattern plays its own shapes.' },
  /** A progression through the keys, back home at the end. */
  keyWalk: {
    label: 'Keys',
    one: 'One key',
    'semitones-up': 'Chromatically, rising',
    'semitones-down': 'Chromatically, falling',
    'semitones-up-down': 'Chromatically, up and back',
    'tones-up': 'In whole steps, rising',
    'tones-down': 'In whole steps, falling',
    fifths: 'Circle of fifths, falling',
    'fifths-up': 'Circle of fifths, rising',
    'minor-thirds': 'In minor thirds',
    'major-thirds': 'In major thirds',
  },
  /** Why a pattern or figure, or a view of the music (ADR 0108), is closed to the music. */
  needs: {
    tune: 'Needs a melody staff',
    key: 'Needs a key',
    simpleTime: 'Needs simple time',
    words: 'Needs words',
    chords: 'Needs chord symbols',
  },
  /** The right hand's figures in the Setup, by what they do. */
  rhGroup: {
    chords: 'Chords',
    broken: 'Broken chords',
    moving: 'Moving voices',
    tune: 'With the melody',
    styles: 'Styles',
  },
  /** The left hand's figures in the Setup, by what they do. */
  lhGroup: {
    held: 'Held',
    octaves: 'Octaves',
    arpeggios: 'Arpeggios',
    lines: 'Bass lines',
    styles: 'Styles',
  },
  /** The transport's Sound (ADR 0105): the count-in, the click, and each part's volume. */
  sound: {
    title: 'Sound',
    countIn: 'Count-in',
    countInInfo: 'A bar of clicks before the music starts, its beats counted down on the screen.',
    click: 'Metronome',
    clickInfo: 'A click on every beat while the music plays.',
    volume: 'Volume',
    staves: 'Staves',
    recording: 'Recording',
    onlyChords: 'Only the chords',
  },
  /** The count-in's beat as a screen reader hears it, its number large on the screen. */
  // How much the 8ths swing (ADR 0115): four feels, each drawn as its beat.
  swing: {
    label: 'Swing',
    about:
      'Swing plays each pair of 8th notes long-short instead of even, the beats where they were. Straight: even. Light: a little late, 3 to 2. Medium: as triplets, 2 to 1, as jazz and blues swing. Hard: a dotted 8th and a 16th, 3 to 1.',
    straight: 'Straight',
    light: 'Light',
    medium: 'Medium',
    hard: 'Hard',
  },
  // The transport's Pace (R36, flowkey's Tempo menu): the modes at the learner's own pace, then the
  // speeds to listen and play along at.
  // The transport's Practice (its canvas): how you play along, the tempo, the metronome.
  // The transport's Keyboard (its canvas's Piano sheet): what stands in the keys' place.
  pianoSheet: {
    title: 'Piano',
    show: 'Show the piano',
    view: 'The piano as',
    hands: '3D piano',
    keys: '2D keys',
    sound: 'Sound',
    grand: 'Grand piano',
    offline: 'Offline: a lighter piano plays the notes not downloaded',
    midi: 'MIDI keyboard',
    angle: 'Angle',
    angles: { seat: 'Seat', above: 'Above' },
    handsOnKeys: 'Hands on the keys',
    range: 'Range',
    rangeShown: 'The keys shown: {{from}} to {{to}}',
    ranges: { chord: 'Fit the chord', two: '2 octaves', four: '4 octaves' },
    // The Player's Range (its Piano sheet, the canvas's): the song's keys, or a keyboard's span.
    songRanges: { song: 'Fit the song', '61': '61 keys', '76': '76 keys', '88': '88 keys' },
    piano: 'Piano',
    // The band's Labels on a laptop (PlayerDesk's Piano keys popover): `keyboard.namedKeys`.
    named: { c: 'C only', all: 'All notes', none: 'None' },
    labels: 'Labels',
    label: {
      names: 'Note names',
      degrees: 'Degrees',
      intervals: 'Intervals',
      fingers: 'Fingers',
      none: 'None',
    },
  },
  // The Audio panel (R74, the board's AUDPANEL; Flat's Audio): the room, then each part's level.
  audio: {
    room: 'Room',
    rooms: { off: 'Off', studio: 'Studio', hall: 'Hall', cathedral: 'Cathedral' },
    volume: 'Volume',
    master: 'Master volume',
    solo: 'Solo {{part}}',
    mute: 'Mute {{part}}',
    level: '{{part}} volume',
  },
  // The Player's band (R74, PlayerDesk's): its transport, Playback options and Transpose.
  rail: {
    versions: 'Versions',
    view: 'View',
    audio: 'Audio',
    search: 'Search',
    shortcuts: 'Shortcuts',
  },
  band: {
    mode: 'Mode',
    listen: 'Listen',
    wait: 'Wait',
    speed: 'Playback speed',
    slower: 'Slower',
    faster: 'Faster',
    metronome: { countIn: 'Metronome: count-in', on: 'Metronome: on', off: 'Metronome: off' },
    transpose: 'Transpose',
    semitones: 'Semitones',
    down: 'Down a semitone',
    up: 'Up a semitone',
    key: 'Key',
    backTo: 'Back to {{key}}',
    loop: 'Loop',
    stopLoop: 'Stop looping',
    play: 'Play',
    pause: 'Pause',
    menu: 'The song’s menu: {{name}}',
  },
  practiceSheet: {
    tempo: 'Tempo',
    tap: 'Tap',
    title: 'Practice',
    of: 'Practice: {{mode}}',
    wait: 'Wait',
    play: 'Play',
    scoreTempo: 'Score tempo: {{tempo}} BPM',
    metronome: 'Metronome',
    metronomeOff: 'Off',
    metronomeCountIn: 'Count-in',
    metronomeOn: 'On',
    // The loop's own rows, under its bars, once bars are looped (PlayerApp's Practice sheet).
    loopBar: 'Loop bar {{first}}',
    loopBars: 'Loop bars {{first}}–{{last}}',
    repeats: 'Repeats',
    endless: 'Endless',
    between: 'Between repeats',
    betweenNone: 'None',
    betweenCountIn: 'Count-in',
    betweenRest: 'Rest',
    speedUp: 'Speed up each pass',
  },
  pace: {
    title: 'Pace',
    of: 'Pace: {{value}}',
    // Listening, the button shows the tempo as a metronome mark: its name says it too (WCAG 2.5.3).
    needsPiano: 'Connect a piano or show the Keyboard.',
    // The hands at the keys stand in for them, and hands on screen cannot be played.
    needsKeysNotHands: 'Connect a piano, or show the Keyboard instead of the hands.',
    speed: '{{percent}} speed',
    // The popover's slider: a share of the piece's tempo, 50% to 200% in 5% steps (ADR 0105).
    own: 'Original tempo',
    speedTraining: 'Speed training',
  },
  // The Player's shortcuts, as the sheet lists them.
  shortcuts: {
    group: 'Player',
    playStop: 'Play or stop',
    back: 'A step back',
    next: 'A step forward',
    faster: 'Listen 5% faster',
    slower: 'Listen 5% slower',
    loop: 'Loop the bar, or remove the loop',
    start: 'Back to the first bar',
    reachBack: 'Loop a bar further back, or one less',
    reachNext: 'Loop a bar further on, or one less',
    reachStart: 'Loop to the first bar',
    reachEnd: 'Loop to the last bar',
    close: 'Remove the loop, or close',
  },
  loop: 'Loop',
  // The transport's Loop while bars are looped: named by them, a tap removes the loop (its boards).
  loopOn: {
    bars: 'Bars {{first}}–{{last}}',
    bar: 'Bar {{first}}',
    remove: 'Loop {{bars}}, remove',
  },
  back: 'Back',
  /** The transport's ‹ and ›: a note (or chord) at a time. */
  previousNote: 'Previous note',
  nextNote: 'Next note',
  // The Settings' head (its canvas): Edit score, the whole row under the song's name.
  play: 'Play',
  stop: 'Stop',
  /** The transport (Pace, Loop, ‹ Play ›, Hands, the keyboard), as a screen reader names it. */
  transport: 'Playback',
  playThese: 'Play {{notes}}',
  right: 'Correct',
  notThat: 'Not {{note}}',
  octaveLower: 'Play it an octave lower',
  octaveHigher: 'Play it an octave higher',
  finishedClean: 'Played through without a slip',
  finishedScore: 'Played through · Score {{score}}%',
  newBest: 'New best',
  bestScore: 'Best {{score}}%',
  // Played through: a Wait pass at the song's end (the board's PlayerDone).
  done: {
    title: 'Played through',
    of: '{{hands}} · Wait',
    percent: '{{score}}%',
    scoreLabel: 'right first time',
    bpm: 'BPM, {{mark}}',
    scoreTempo: 'the score’s tempo',
    scoreTempoWas: 'score tempo {{tempo}}',
    bars: 'Bars',
    barsLabel: 'Slips, four bars at a time',
    group: '{{first}}–{{last}}',
    slips_zero: 'No slips',
    slips_one: '{{count}} slip',
    slips_other: '{{count}} slips',
    pauses_one: '{{count}} pause',
    pauses_other: '{{count}} pauses',
    groupAria: 'Bars {{bars}}: {{slips}}. Loop them',
    groupAriaPauses: 'Bars {{bars}}: {{slips}}, {{pauses}}. Loop them',
    practiseBar: 'Practise bar {{first}}',
    practiseBars: 'Practise bars {{first}}–{{last}}',
    again: 'Play again',
    tryPlay: 'Try it in Play',
    streak_one: '{{count}} day in a row',
    streak_other: '{{count}} days in a row',
  },
  /** An exercise's Setup: the choices its rule takes. */
  // A scale run's practice, as the reference app's Practice Scale sheet.
  scalePractice: {
    hands: 'Hands',
    startsOn: { rh: 'Right hand starts on', lh: 'Left hand starts on' },
    out: {
      above: 'Its run would go past the top of the piano',
      below: 'Its run would go below the bottom of the piano',
    },
    tempo: 'Tempo',
    metronome: 'Metronome',
    rest: {
      label: 'Ticks between loops',
      info: 'Beats of clicks before each repeat, to reset the hand before the scale comes round again',
      none: 'None',
    },
  },
  // An exercise's tempos, rung by rung.
  tempoLadder: {
    label: 'Tempo ladder',
    info: 'In Wait mode the ladder climbs one rung once four passes in a row are clean, and steps back a rung after a slip. The exercise opens at the tempo you last played it at.',
  },
  exercise: {
    nextKey: 'Next key',
    title: '{{name}}: {{of}}',
    // Hanon's The Virtuoso Pianist, Part I: which exercise.
    rhythm: { label: 'Rhythm', even: 'Even', dotted: 'Dotted', reverse: 'Reverse dotted' },
    hanon: { label: 'Exercise', number: 'No. {{number}}', name: 'Hanon No. {{number}}' },
    scale: 'Scale',
    chord: 'Chord',
    startOn: 'Start on',
    fingering: 'Fingering',
    fingerings: { thumb: 'From the thumb', scale: 'As the scale' },
    octaves: 'Octaves',
    figure: 'Figure',
    voicing: 'Voicing',
    voicings: { close: 'Close', drop2: 'Drop 2' },
    from: 'From',
    chordTones: { root: 'Root', third: '3rd', fifth: '5th', seventh: '7th' },
    tonality: 'Major or minor',
    tonalities: { major: 'Major', minor: 'Minor' },
  },
} as const
