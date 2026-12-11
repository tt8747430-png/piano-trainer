"""A song's `match.txt`: what its printed sheet has that its files lack, written from the song's PDF and its page in
the choir's book. Every line is optional: the house template is where a song starts (the title from the folder's
name, no voice names before the staves, the tempo set but not printed, template/house.mss), and every line here
makes the song print exactly as its sheet wherever the sheet differs from it.

    title: 4 Ce poate fi mai minunat?  the title as printed, where it is not the folder's name (its punctuation)
    composer: Valer Bogdan             the name printed at the right, under the title
    lyricist: Valentin Popovici        the name printed at the left (the words' author); in both, ` / ` starts a new
                                       line (a credit printed on several)
    subtitle: Cor mixt (SATB)          the line printed under the title (`-`: the file's, which the sheet does not
                                       print, left out)
    same-as: 089. Aleluia              a collection's copy of a numbered song: no score is made here (build skips it)
    alone: Alto                        all there is of the song is one voice's file, its sheet printed from it: no
                                       score is made (Colinde's "O noapte sfanta")
    file: 67. Fiti tari.mscz           the full score the sheet is printed from, where the folder has another
    assemble                           build from the one-voice files, the full file not being the choir's (a
                                       piano score: song 99)
    multirests                         bars of rest in every voice printed as one rest with their count, as the sheet
                                       (`: 1`: a single bar of rest too, as a numbered rest: men's "O, Te privim")
    key: F                             the key (a major key's tonic, or a minor's with m: Dm), for a song written in
                                       from its sheet alone (every voice in [Voice notes])
    time: 6/8                          its time signature, likewise (C common time, C| cut time, as printed)
    spatium: 1.4                       staff space in mm, where the sheet's staff or its pages need another size
    systems: 1 5 9 13 16 | 20 22 25    first bar of each line; | starts a new page (0: a pickup the sheet leaves
                                       unnumbered, written in as `@0`)
    hide-empty-staves                  a staff with nothing to sing in a line is left out, as printed (`: all` in the
                                       first line too, song 52)
    show-tempo                         the tempo mark printed, as a sheet exported from MuseScore has it
    show-names                         the voice names printed before the staves (`: S/A, T/B`: as the sheet prints
                                       them, a staff's name to each, `/` a new line; song 86; `;` between
                                       them where a name holds a comma: `S, A; T, B`, song 92; `TENOR 1/TENOR 2 =
                                       T1/T2`: the short name the later lines print, men's 25)
    verse-labels: 1 S+A, 2 T+B         a verse's label printed in bold italics before its first syllable, as the
                                       sheet names who sings it (the syllable stays under its note)
    lyrics-size: 10                    the words' size in points, where the sheet's differ or its lines need it
    line-hyphens                       a hyphen before a word's syllable that starts a line, where the sheet prints
                                       one (a MuseScore 4.5 print: men's 36)
    respell: e-un=e'un, ori-=ori--     a file's syllable as the sheet spells it, whole syllables only (song 56's
                                       elisions printed with an apostrophe); `--` after it starts a word, its
                                       hyphen drawn to the next syllable; `@13 în=În` in that bar alone
    cedillas                           ş and ţ with a cedilla in every word, the title and the credits, where the
                                       sheet prints them so and the file has ș and ț (song 24)
    black                              every note, stem and mark in black, where the file colours them and the
                                       sheet prints black (song 24's file colours each voice)
    no-courtesy-times                  no time signature at a line's end before a change at the next line's start,
                                       where the sheet prints none (song 7, bar 90)
    changes-after-repeats              a time or key change after a repeat's closing barline, as printed (song 7,
                                       bar 107), not before it
    count-pickup                       the sheet numbers its pickup as bar 1 (bars here follow the sheet)
    clear-dynamics                     the file's dynamics and hairpins left out (the sheet prints none, or only `marks:`)
    pickup                             the file's first bar is a pickup the sheet leaves unnumbered (`@0` here)
    dashed: 20 22                      ties and slurs in these bars drawn dashed, as printed (`5:slur`: the slurs
                                       alone, the ties solid, song 102)
    beams                              eighths beamed together (by default each has its own flag, as sung lines are)
    beat-beams                         entered eighths beamed beat by beat, as a sheet beamed by hand (by default as
                                       MuseScore groups them)
    slurs-as-musescore                 slurs written as MuseScore writes them: a chord's slur end before the next
                                       one's start, a slur across a barline in measures and a fraction (two slurs
                                       of one length in a voice were read joined by the wrong ends: men's "Îngeri
                                       mii", bars 9-12 and 15-18)
    melisma-through                    a held syllable's slur runs on through bars that strike no syllable (men's
                                       "Îngeri mii": "Glo" over bars 9-12)
    words-by-time                      a part whose notes each fall on another voice's note takes that voice's words
                                       by moment, not in order; a note that spans the rest of a word sings it
                                       ("de-a", men's "Îngeri mii", bar 3)
    part-words: Alto 15 Tenor          bars where a part sings another voice's words at its notes' moments, where
                                       it moves with that voice and would take another's (song 28: the altos with
                                       the men's "Sa-tan cu-rând", not the sopranos' "rând va fi")
    both-stems: 8                      bars of a song put together from one-voice files where a unison keeps both
                                       voices' stems on its one head, as printed (song 28); elsewhere the lower is hidden
    unison-stems                       a `u:` prints as the staff-mate's note on one head with both stems, as the
                                       sheet prints a shared note (owner, 2026-12-09); it takes no syllable
    verse-slurs                        a slur both voices of a staff share, under which the staff-mate's own words
                                       sing on in some verse, holds only the verses that hold: the part takes the
                                       mate's words there (song 1, bar 79: the basses' "ne-în", verse 2 "ne___")
    flagged: 1-9, 35-36                bars sung without words (a choir humming), flagged as the sung bars are
    footer-first                       the `footer:` on the first page alone, as the sheet prints it (song 56)
    triplet-brackets                   a bracket over every triplet, beamed ones too, as the sheet prints them (song
                                       39); MuseScore draws one only over flagged notes
    flagged-triplets: 33 37            bars whose triplets the sheet flags note by note under their bracket (song 10),
                                       where a triplet otherwise keeps its beam
    wordless: Tenor Bass 49-64         bars where those voices' parts take no words, the sheet printing none for
                                       them (Sprijin mi-e Hristos: the men under the women's verse 3, a line of
                                       their own that no other voice's syllables fit)
    beamed-sixteenths                  a beat holding a sixteenth keeps its beam, every other eighth flagged, as the
                                       sheet beams a dotted eighth and its sixteenth (song 56)
    beamed: 4, 8                       sung bars whose eighths the sheet beams (a melisma), beamed as MuseScore groups them
                                       (`23 upper`: on the upper staff only, `lower` the lower; `7+3/4 lower`:
                                       from that point of the bar on, the bar's earlier eighths flagged, men's 6)
    unslurred: 1-21                    bars where the sheet draws no slur over a held syllable (its beams show it): none
                                       is made there, in the score or a part (a `slur:` line still draws one); a
                                       syllable held inside a word draws its line there, unless it ends in `|`
    lined: 43                          bars where the sheet draws a hold line after a syllable the file holds without
                                       one (song 56's "pe__" over a slurred pair)
    unlined: 10                        bars where the file's words hold a syllable and the sheet draws no line after it
                                       (an older MuseScore left a short one out: men's 36, bar 10)
    below: 24-27                       bars where the file sets its words above their staff and the sheet prints
                                       them under it (by default the file's place stays: a men's echo between the
                                       staves)
    bar-numbers: every                 a number over every bar (`2`: every second; `none`: none, as a sheet that
                                       numbers no bar, men's 13; by default only at a line's start)
    bar-number-style: 6 upright        the bar numbers' size in points and slant (upright, italic), as the sheet
                                       prints them (the house's are its file's own; Casatorie's MuseScore 2 prints)
    numbers-font: Arial                the bar numbers' and the footer's font, where the sheet's differs from the
                                       house's serif (song 16, exported from MuseScore)
    header-font: Times New Roman       the title in the sheet's face (song 56)
    system-spread: 14                  the most room spread between systems in spaces (the house's 24), where the
                                       sheet keeps them closer and leaves the page's foot empty (song 85)
    lyrics-gap: 0.5                    the least room between two syllables in spaces (the house's 1), where the sheet
                                       sets its words closer and fits more bars to a line (song 75)
    title-size: 28                     the title's size in points, where the sheet's is not the house's 20 (song 56)
    title-height: 11                   the title frame's height in spaces: the credits as close under the title as
                                       printed (song 56)
    title-number-apart: -38 Arial 24   the song's number printed apart, left of the centred name (spaces from the
                                       centre), bold in its own face and size (song 85)
    title-name-bold                    the title's number upright and its name bold, as the sheet prints it (song 56)
    credits-size: 8                    the composer's and the words' author's size in points (song 56)
    credits-font: Arial bold           the composer and the words' author in the sheet's face (` bold`: bold) (song 56)
    footer-font: Times New Roman       the footer in the sheet's face; its words may carry <b> and <i>, as printed
    footer-left                        the footer at the page's left, as the sheet prints it (song 56)
    file-octaves                       the file's octaves and clefs kept, where the sheet prints its clef (song 85's
                                       bass clef with the 8 above), not moved to the pitch the voices sing
    footer-even                        the footer on the even pages alone, as the sheet prints it on its second (song 75)
    page-of-pages                      "1 / 2" at the foot's outer corner of every page, as a MuseScore print (song 75)
    lyrics-font: Times New Roman bold  the words in the sheet's face (` bold`: bold), where it is not the house's Arial
                                       (song 56)
    texts-font: Arial                  the texts over and under the staves in the sheet's font, where it is not the
                                       house's serif (song 19)
    texts-size: 12                     the texts over the staves in the sheet's size in points (song 27's "Moderato
                                       religioso", "dolce")
    no-page-numbers                    no page number at a page's top, as a sheet that prints none (song 18)
    unnumbered: 1                      bars printed without their number: bar 1 after a pickup, as a MuseScore 2
                                       sheet numbers every bar but the first (Casatorie); a bar after a line that
                                       starts mid-bar (`split:`), which a sheet numbering lines leaves bare (song 11)
    solo: Duet 1, Duet 2               voices on a staff of their own above the choir (a duet or a solo), their
                                       notes in `[Duet 1 notes]` blocks (as the choir's), the staff hidden in the
                                       lines where they rest, a part for each
    split-staff: 64-79                 the upper staff printed as two in those bars (song 17's solos): the upper voice
                                       on a staff of its own above, its words under it, the lower voice alone on the
                                       staff below; the added staff hidden in the other lines and blank in their bars.
                                       Texts at those bars: `above` over the added staff, `middle` over the staff below.
                                       The lower voice's stems point down there, as a second voice's; `64-79 up
                                       72-74,76-78`: its halves and longer point up in those bars, as printed;
                                       `up-all 31-34`: every stem up in those bars (song 19)
    split-lower: 18-26                 the lower staff printed as two in those bars (song 19: the basses on a staff of
                                       their own under the tenors): the lower voice on a staff added below, the upper
                                       alone above it with its stems up; a text `bottom` stands over the added staff
    solo-clef: 1 G8, 105 G             the solo staff's clef from those bars (G8: treble with the 8 below, a man's
                                       voice; G: treble; F: bass), where the sheet changes it (song 82); by default G
    drop-part: 1                       a part of the choir's file the sheet does not print (an accompaniment), left out
    split: 15+5/8                      a bar the sheet breaks over a line's end, there (its second part starts the
                                       next line: `systems: … 15+5/8`); `11+5/4 counted`: the sheet numbers the
                                       second part as the next bar (`systems: … 12`, and every later bar one on;
                                       `[Voice notes]` keep the bars before the split); `5+3/8 numbered`: the
                                       line that starts there carries bar 5's number and bar 6 none (men's 10)
    repeat: 9+3/4 17, 63 70            a repeat from bar 9, 3/4 in (the bar is split there, as printed), to bar 17;
                                       several, by commas; `16 -` a repeat sign the sheet opens and never closes
                                       (song 84); `- 9` one it closes and never opens (back to the start, men's 6);
                                       `- 35+1/4` one that closes 1/4 into bar 35, the rest of the bar after it
                                       uncounted (men's 12: the Coda's pickup after the sign)
    ending: 69-70 1, 71-72 2           first and second endings over those bars, in place of the file's (the last left
                                       open, as printed, unless it is the only one); `23 1+2+3`: one ending for
                                       several verses, printed "1, 2, 3." (song 100); `17-24 3 Coda`: the word
                                       after the number printed with it ("3. Coda", men's 29); an ending past
                                       2 has the repeat before it played as many times
    double: 28 45                      a double barline at the end of these bars, as printed
                                       (`10+1/2`: after the first part of bar 10, split there)
    final: 23                          a final barline (thin, thick) at the end of these bars, as printed before a
                                       Coda (men's 14)
    bar-length: 17 7/8                 a bar printed shorter than its time (the last after a pickup), its trailing
                                       rests left out; `79 0`: a bar of rests the sheet does not print, left out;
                                       `1 3/4` longer than the file writes it: rests before its notes (a pickup
                                       the sheet prints as a whole bar, men's 14)
    time-change: 91 6/8                a new time signature from that bar (as `time:`)
    key-change: 64 C, 67 Bb            a new key signature from that bar (as `key:`); `23+3/8 Eb` inside a bar
                                       the sheet splits there (`split: 23+3/8`): from the split on
    tempo: 105                         the tempo as printed (`110 Allegro`: with its word, printed before it)
    tempo-change: 158 65 Andante       a new tempo from that bar, with its word where printed (song 82)
    footer: Corul ...                  a line of text at the foot of each page (` // ` starts a new line: song 100;
                                       a single `/` is printed, as song 91's "Nürnberg / Fürth")
    brace                              the staves joined by a brace, as a sheet exported from MuseScore draws them
    bracket                            the staves joined by a bracket where the file has a brace the sheet does not
                                       print (Casatorie's "Har ceresc")
    italic: Tenor                      a voice's words already in the file, set in italics as printed
    hide-chords                        chord symbols the file has are left off, as the sheet prints none
    marks: 1 pp, 2+1/4 <3/4, 14 fermata, 29 tenuto, 1 text:Moderato religioso
                                       marks as printed: a dynamic (pp p mp mf f ff), a hairpin (< or > with its
                                       length in whole notes) at a bar (+ where in the bar), a fermata over every
                                       voice at that point (fermata/Bass: over that voice alone), a tenuto on every
                                       voice's note there (tenuto/Bass: that voice's; accent the same), a bold italic text, a
                                       breath mark (the sheet's comma) after the note before that point (5+3/4 breath;
                                       `breath upper` over the top staff alone, `breath lower` the second);
                                       ` lower` after a dynamic or hairpin sets it on the second staff, beside the top's
                                       where the sheet prints it on both (`1 f, 1 f lower`: men's 35); ` lower-below`
                                       under the second staff (men's "Sus pe boltă"); ` bottom` over the lower staff's
                                       lower voice, on the staff a `split-lower` gives it (song 19's basses, bar 25);
                                       ` beside` to the left of the words printed above the staff, on their line
                                       (song 25's "mf În")
    hide-staff: Tenor 25-32            a voice's staff left out in those bars (an empty staff, as the sheet has it)
    stems-up: Tenor 35-36              a voice's stems up in those bars, as the sheet prints a staff's chords on one
                                       stem up (song 19's piano bars); `stems-down: Tenor 89, Tenor 93` down
    untie: Bass 38                     a tie the file has and the sheet does not, in that voice's bars (commas)
    slur: Alto 13+1/2 +1/8, ...        a slur the sheet prints for a voice that sings words printed elsewhere
                                       (a voice's own held syllables are slurred from its words): from a bar and
                                       point in it to another, or + its length in whole notes; `dashed` after
                                       it draws that slur dashed, as printed (song 81: one verse sings on where
                                       the others hold)
    text-above: Allegretto             a text of the file's set above the staves, as printed (an Expression text,
                                       which MuseScore 4 sets below; men's 33)
    verse-line: 17-19 2, 22-37 2       a verse's words in those bars set on another verse's line, as the sheet sets
                                       its refrain between the verses (song 85)
    framed: REFREN                     a text of the file's printed in a box with round corners, bold Times, as
                                       the sheet frames it (song 85)
    drop-text: REFREN                  a text or rehearsal mark of the file's that the sheet does not print (men's 33)
    segno: 54                          the segno stands at this bar
    text: 81 above bold italic D.S.% al Coda   printed text at a bar (`8+3/8`: that far into it), above or below the
                                       top staff, `solo` over the solo staff, `lower` over the second staff or
                                       `lower-below` under it (song 102), `bottom` over the staff `split-lower` adds (% is the segno, 𝄌 the Coda's
                                       sign, printed from the music font; Fine, % alone and D.C. or D.S. al
                                       Fine or al Coda become the marks MuseScore plays; a split bar's text stands on its
                                       first part)

    [Soprano]                          words under a voice (any of the choir's voice names)
    1: @1 Bi -- ne -- cu -- vân -- tat să fi -- e Dom -- nul, ...
    2: @18 bi -- ru -- in -- ța ...
    [Tenor italic]                     printed in italics, as the men's own words often are
    [Soprano above]                    printed above the staff (a voice's own words over a shared staff)
    [Alto notes]                       a voice's notes, entered from the sheet where the files lack them
    1: @3 F4:4. Eb4:8 D4:4 r:4 @8 G4:2 r:4 u:4

Words are syllables in order, one per note the voice sings (a note that only continues a tie takes none, unless the
syllable starts with `^`, as where one verse holds and another sings on): `--` joins the syllables of a word, `_`
holds a syllable over the next note, `*` passes over a note that is not sung to these words (an instrumental note), a
syllable ending in `|` draws no line over the notes it holds (where the sheet prints none; inside a word, its hyphen
alone shows the hold: `Pri| _ -- ier`, men's 8, bar 25), `@N` moves to the first
note of bar N (as the bar is numbered on the page). `python3 scripts/choir notes <score.mscz> <staff> <voice>` lists
a voice's notes bar by bar, for writing the words against them.

Notes: `Eb4:8.` is a pitch and octave, its length (1 2 4 8 16 32) and dots; `r:4` a rest; `R:4.` the bar rest of a bar
printed short (men's 12, bar 26: a 3/8 bar of rest in 6/8); `x:4` a rest not printed (the staff's other voice sings
alone there, as the sheet prints it); `u:4` the note the staff's other voice sings, in unison (one notehead, as printed;
the voice's part takes that note); `~` after a length ties to the next note; `t` after a length makes it a triplet's
third; `!` last prints the note's accidental where the key or the bar would not (a courtesy accidental: men's 12, bar
31's natural), `?` prints it in parentheses (men's 13, bars 14 and 22: the flat back after a B natural); `/` last ends
a beam at the note, the next one flagged or starting a beam of its own, where the sheet breaks a beam MuseScore would
draw (men's 37, bar 7: two eighths flagged between beamed pairs); `C#5+E4:8` is a
chord (a voice divided, both notes in its part). A bar holds only the notes written in it: one the sheet prints short (a
pickup, a bar cut before a repeat) is short.
"""

import os
import re
from fractions import Fraction

from common import VOICE_NAMES


def time_of(value):
    """A time signature as printed (C, C|, 6/8) to (beats, beat type, symbol)."""
    v = value.strip()
    if v in ('C', 'C|'):
        return (4, 4, 'common') if v == 'C' else (2, 2, 'cut')
    beats, _, beat_type = v.partition('/')
    return (int(beats), int(beat_type), None)


def read(song_dir):
    """A song's spec: the house template's defaults, and its match.txt where it has one (`matched`)."""
    path = os.path.join(song_dir, 'match.txt')
    matched = os.path.exists(path)
    # An unmatched song keeps its file's own title (its number may stand apart from it).
    spec = dict(title=folder_title(song_dir) if matched else None, spatium=None, systems=[], hide_empty=False,
                hide_tempo=True, hide_names=True, blocks=[], texts=[], segno=None, notes=[], solo_notes=[],
                matched=matched)
    if not matched:
        return spec
    block = None
    for raw in open(path, encoding='utf-8'):
        line = raw.split('#', 1)[0].rstrip() if not raw.lstrip().startswith(('1', '2', '3', '4', '5', '6')) else raw.rstrip()
        if not line.strip():
            continue
        m = re.match(r'\[(.+?)\]\s*$', line.strip())
        if m:
            words = m.group(1).split()
            italic = 'italic' in words
            is_notes = 'notes' in words
            name = ' '.join(w for w in words if w not in ('italic', 'notes', 'above'))
            solo = name in spec.get('solo', [])
            if name not in VOICE_NAMES and not solo:
                raise SystemExit(f'{path}: unknown voice {name}')
            block = dict(voice=name, italic=italic, above='above' in words, verses={})
            spec[('solo_notes' if solo else 'notes') if is_notes else 'blocks'].append(block)
            continue
        m = re.match(r'\s*(\d+):\s*(.*)$', line)
        if m and block is not None:
            block['verses'].setdefault(int(m.group(1)), []).extend(m.group(2).split())
            continue
        key, _, value = line.partition(':')
        key = key.strip()
        if key == 'title':
            spec['title'] = value.strip()
        elif key in ('same-as', 'alone'):
            spec[key.replace('-', '_')] = value.strip()
        elif key in ('composer', 'lyricist', 'subtitle'):
            spec[key] = value.strip().replace(' / ', '\n')  # ` / `: a new line, as a credit printed on several
        elif key == 'key':
            spec['key'] = FIFTHS[value.strip()]
        elif key == 'time':
            spec['time'] = time_of(value)
        elif key == 'spatium':
            spec['spatium'] = value.strip()
        elif key == 'lyrics-size':
            spec['lyrics_size'] = value.strip()
        elif key == 'systems':
            # `15+5/8`: a line that starts inside bar 15, where the sheet breaks it (with `split:`)
            spec['systems'] = [[int(b.partition('+')[0]) for b in page.split()] for page in value.split('|')]
            spec['split_starts'] = {int(b.partition('+')[0]) for b in value.split() if '+' in b}
        elif key == 'hide-empty-staves':
            spec['hide_empty'] = value.strip() or True
        elif key == 'show-tempo':
            spec['hide_tempo'] = False
        elif key == 'repeat':
            for item in value.split(','):
                a, b = item.split()
                bar, _, at = a.partition('+')
                end, _, end_at = b.partition('+')
                spec.setdefault('repeats', []).append((None if a == '-' else int(bar), Fraction(at) if at else Fraction(0),
                                                       None if b == '-' else int(end),
                                                       Fraction(end_at) if end_at else Fraction(0)))
                if end_at:
                    # what follows the sign is the bar's uncounted second part
                    spec.setdefault('splits', []).append((int(end), Fraction(end_at)))
            spec['repeat'] = spec['repeats'][0]
        elif key == 'bar-length':
            for item in value.split(','):
                bar, length = item.split()
                spec.setdefault('bar_lengths', []).append((int(bar), Fraction(length)))
        elif key == 'double':
            # `10+1/2`: at the end of the first part of a bar split there (men's 18: the double bar before its Coda)
            spec['doubles'] = [(int(b.split('+')[0]), '+' in b) for b in value.split()]
        elif key == 'final':
            spec['finals'] = [(int(b), False) for b in value.split()]
        elif key == 'ending':
            for item in value.split(','):
                # `17-24 3 Coda`: a word after the number is printed with it ("3. Coda", men's 29)
                bars, number, *label = item.split()
                a, _, b = bars.partition('-')
                spec.setdefault('endings', []).append((int(a), int(b or a), number.replace('+', ', '), ' '.join(label)))
        elif key == 'key-change':
            for item in value.split(','):
                bar, k = item.split()
                if '+' in bar:
                    # inside a bar the sheet splits (`split: 23+3/8`): set on its second part (song 97)
                    b, at = bar.split('+')
                    spec.setdefault('split_key_changes', []).append((int(b), Fraction(at), FIFTHS[k]))
                else:
                    spec.setdefault('key_changes', []).append((int(bar), FIFTHS[k]))
        elif key == 'time-change':
            for item in value.split(','):
                bar, sig = item.split()
                spec.setdefault('time_changes', []).append((int(bar), time_of(sig)))
        elif key == 'tempo':
            bpm, _, words = value.strip().partition(' ')
            spec['tempo'] = int(bpm)
            if words:
                spec['tempo_words'] = words.strip()
        elif key == 'tempo-change':
            for item in value.split(','):
                bar, bpm, *words = item.split()
                spec.setdefault('tempo_changes', []).append((int(bar), int(bpm), ' '.join(words)))
        elif key == 'bar-numbers':
            spec['bar_numbers'] = value.strip()
        elif key == 'bar-number-style':
            size, slant = value.split()
            spec['bar_number_style'] = (size, {'upright': '0', 'italic': '2'}[slant])
        elif key == 'header-font':
            spec['header_font'] = value.strip()
        elif key in ('title-size', 'title-height', 'credits-size', 'lyrics-gap', 'system-spread'):
            spec[key.replace('-', '_')] = value.strip()
        elif key == 'title-number-apart':
            # `-38 Arial 24`: spaces left of the centre, the face, the size in points
            x, *face, size = value.split()
            spec['title_number_apart'] = (x, ' '.join(face), size)
        elif key == 'verse-line':
            for item in value.split(','):
                bars, line = item.split()
                a, _, b = bars.partition('-')
                for n in range(int(a), int(b or a) + 1):
                    spec.setdefault('verse_line', {})[n] = int(line)
        elif key == 'framed':
            spec['framed'] = {w.strip() for w in value.split(',')}
        elif key == 'credits-font':
            face = value.strip()
            spec['credits_font'] = (face.removesuffix(' bold'), face.endswith(' bold'))
        elif key == 'footer-font':
            spec['footer_font'] = value.strip()
        elif key == 'lyrics-font':
            face = value.strip()
            spec['lyrics_font'] = (face.removesuffix(' bold'), face.endswith(' bold'))
        elif key == 'texts-font':
            spec['texts_font'] = value.strip()
        elif key == 'part-words':
            # `Alto 15 Tenor, Alto 20-21 Bass`: in those bars the part sings that voice's words
            for item in value.split(','):
                who, bars, whose = item.split()
                lo, _, hi = bars.partition('-')
                spec.setdefault('part_words', {}).setdefault(who, []).append(
                    (set(range(int(lo), int(hi or lo) + 1)), whose))
        elif key == 'both-stems':
            spec['both_stems'] = tuple(value.replace(',', ' ').split())
        elif key == 'texts-size':
            spec['texts_size'] = value.strip()
        elif key == 'numbers-font':
            spec['numbers_font'] = value.strip()
        elif key == 'footer':
            spec['footer'] = value.strip()
        elif key == 'solo':
            spec['solo'] = [v.strip() for v in value.split(',')]
        elif key == 'solo-clef':
            spec['solo_clefs'] = {int(b): c for b, c in (x.split() for x in value.split(','))}
        elif key == 'drop-part':
            spec['drop_parts'] = [int(v) for v in value.split()]
        elif key == 'split':
            for item in value.split(','):
                words = item.split()
                bar, at = words[0].split('+')
                spec.setdefault('splits', []).append((int(bar), Fraction(at)))
                if 'counted' in words[1:]:
                    # the sheet numbers the bar's second part as a bar of its own (song 45)
                    spec.setdefault('counted_splits', set()).add(int(bar))
                if 'numbered' in words[1:]:
                    # the line that starts in the bar's second part carries the bar's number, the next bar none
                    # (men's 10: "5" over the second line, which starts in bar 5's second half)
                    spec.setdefault('numbered_splits', set()).add(int(bar))
        elif key == 'file':
            spec['file'] = value.strip()
        elif key == 'assemble':
            spec['assemble'] = True
        elif key == 'multirests':
            spec['multirests'] = int(value.strip() or 2)
        elif key == 'brace':
            spec['brace'] = True
        elif key == 'marks':
            for item in value.split(','):
                item = item.strip()
                bar, _, what = item.partition(' ')
                bar, _, at = bar.partition('+')
                spec.setdefault('marks', []).append(dict(bar=int(bar), at=Fraction(at) if at else Fraction(0),
                                                         what=what.strip()))
        elif key == 'slur':
            for item in value.split(','):
                parts = item.split()
                dashed = parts[-1] == 'dashed'
                parts = parts[:-1] if dashed else parts
                spec.setdefault('slurs', []).append((' '.join(parts[:-2]), point(parts[-2]), point(parts[-1]), dashed))
        elif key == 'untie':
            name, _, bars = value.strip().rpartition(' ')
            spec.setdefault('untie', []).append((name.strip(), [int(b) for b in bars.split(',')]))
        elif key == 'hide-staff':
            name, _, rng = value.strip().rpartition(' ')
            a, _, b = rng.partition('-')
            spec.setdefault('hide_staff', []).append((name.strip(), int(a), int(b or a)))
        elif key in ('stems-up', 'stems-down'):
            for item in value.split(','):
                name, _, rng = item.strip().rpartition(' ')
                a, _, b = rng.partition('-')
                spec.setdefault('stems_up', []).append((name.strip(), int(a), int(b or a), key[6:]))
        elif key == 'hide-chords':
            spec['hide_chords'] = True
        elif key == 'italic':
            spec['italic'] = value.split(',')
        elif key == 'beams':
            spec['beams'] = True
        elif key == 'beat-beams':
            spec['beat_beams'] = True
        elif key in ('slurs-as-musescore', 'melisma-through', 'words-by-time', 'verse-slurs', 'unison-stems',
                     'triplet-brackets', 'footer-first', 'beamed-sixteenths',
                     'title-name-bold', 'footer-left', 'footer-even', 'page-of-pages', 'file-octaves'):
            spec[key.replace('-', '_')] = True
        elif key == 'wordless':
            names = [w for w in value.replace(',', ' ').split() if not w[0].isdigit()]
            bars = set()
            for item in value.replace(',', ' ').split():
                if item[0].isdigit():
                    a, _, b = item.partition('-')
                    bars.update(range(int(a), int(b or a) + 1))
            for name in names:
                spec.setdefault('wordless', {}).setdefault(name, set()).update(bars)
        elif key == 'flagged-triplets':
            for item in value.replace(',', ' ').split():
                a, _, b = item.partition('-')
                spec.setdefault('flagged_triplets', set()).update(range(int(a), int(b or a) + 1))
        elif key in ('flagged', 'beamed', 'unslurred', 'below', 'unlined', 'lined'):
            # bars by commas; only `beamed` names a staff after a space, the others take spaces as commas too
            # (`unslurred: 3 5 11` once left bars 5 and 11 slurred, men's 25)
            for item in (value.split(',') if key == 'beamed' else value.replace(',', ' ').split()):
                item, _, where = item.strip().partition(' ')
                item, _, at = item.partition('+')
                a, _, b = item.partition('-')
                bars = range(int(a), int(b or a) + 1)
                if key == 'beamed' and at:
                    # beamed from a point in the bar on (`7+3/4 lower`: men's 6, the men's slurred pair on beat 4)
                    spec.setdefault('beamed_from', {}).setdefault(('upper', 'lower').index(where), {})[int(a)] = \
                        Fraction(at)
                elif key == 'beamed' and where:
                    # beamed on one staff only (`23 upper`: men's 5, the tenors beam where the baritones flag)
                    spec.setdefault('beamed_on', {}).setdefault(('upper', 'lower').index(where), set()).update(bars)
                else:
                    spec.setdefault(key, set()).update(bars)
        elif key == 'dashed':
            spec['dashed'] = [(int(b.partition(':')[0]), b.partition(':')[2] or None) for b in value.split()]
        elif key == 'segno':
            spec['segno'] = int(value)
        elif key == 'text':
            words = value.split()
            bar, _, at = words[0].partition('+')
            place = words[1]
            flags = [w for w in words[2:4] if w in ('bold', 'italic')]
            spec['texts'].append(dict(bar=int(bar), at=Fraction(at) if at else Fraction(0), place=place,
                                      bold='bold' in flags, italic='italic' in flags,
                                      text=' '.join(words[2 + len(flags):])))
        elif key == 'split-lower':
            a, _, b = value.strip().partition('-')
            spec['split_lower'] = (int(a), int(b))
        elif key == 'split-staff':
            words = value.split()
            first, _, last = words[0].partition('-')
            spec['split_staff'] = (int(first), int(last))
            for kind, bars in zip(words[1::2], words[2::2]):
                # `up`: the halves and longer up in those bars (song 17); `up-all`: every stem up (song 19)
                key_up = {'up': 'split_up', 'up-all': 'split_up_all'}[kind]
                spec[key_up] = set()
                for r in bars.split(','):
                    a, _, b = r.partition('-')
                    spec[key_up] |= set(range(int(a), int(b or a) + 1))
        elif key == 'drop-text':
            spec.setdefault('texts_dropped', set()).add(value.strip())
        elif key == 'text-above':
            spec.setdefault('texts_above', set()).add(value.strip())
        elif key == 'bracket':
            spec['bracket'] = True
        elif key == 'unnumbered':
            spec['unnumbered'] = {int(n) for n in value.replace(',', ' ').split()}
        elif key == 'verse-labels':
            spec['verse_labels'] = dict((int(n), t.strip()) for n, t in (v.strip().split(None, 1) for v in value.split(',')))
        elif key == 'show-names':
            spec['hide_names'] = False
            if value.strip():
                spec['names'] = [n.strip().replace('/', '\n') for n in value.split(';' if ';' in value else ',')]
        elif key == 'clear-dynamics':
            spec['clear_dynamics'] = True
        elif key == 'pickup':
            spec['pickup'] = True
        elif key == 'count-pickup':
            spec['count_pickup'] = True
        elif key == 'line-hyphens':
            spec['line_hyphens'] = True
        elif key == 'respell':
            # `@13 în=În`: in that bar alone (the sheet's capital where a line starts a sentence)
            spec['respell'] = [(int(pair.split()[0][1:]) if pair.strip().startswith('@') else None,
                                *pair.strip().split()[-1].split('=', 1)) for pair in value.split(',')]
        elif key == 'cedillas':
            spec['cedillas'] = True
        elif key == 'black':
            spec['black'] = True
        elif key == 'no-courtesy-times':
            spec['no_courtesy_times'] = True
        elif key == 'changes-after-repeats':
            spec['changes_after_repeats'] = True
        elif key == 'no-page-numbers':
            spec['no_page_numbers'] = True
        else:
            raise SystemExit(f'{path}: cannot read: {line}')
    return spec


# A key's place on the circle of fifths: sharps positive, flats negative.
FIFTHS = {k: i - 7 for i, k in enumerate(['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B',
                                          'F#', 'C#'])}
FIFTHS.update({k + 'm': i - 7 for i, k in enumerate(['Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#',
                                                      'C#', 'G#', 'D#', 'A#'])})


def folder_title(song_dir):
    """A song's title from its folder's name: `002. Glas de trâmbiți a sunat` is `2 Glas de trâmbiți a sunat`."""
    m = re.match(r'(\d+)\.?\s*(.*)', os.path.basename(os.path.abspath(song_dir)))
    return f'{int(m.group(1))} {m.group(2)}' if m else None


def point(t):
    """`13+1/2` as (bar, where in it), `+1/8` as (None, a length), both in whole notes."""
    b, _, a = t.partition('+')
    return (int(b) if b else None), (Fraction(a) if a else Fraction(0))


def syllables(tokens):
    """Word tokens to placements: ('bar', N), ('hold',), ('skip',) or ('word', text, syllabic)."""
    out = []
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t.startswith('@'):
            out.append(('bar', int(t[1:])))
        elif t == '_':
            out.append(('hold',))
        elif t == '*':
            out.append(('skip',))
        elif t == '--':
            pass
        else:
            # A hold (`_`) may stand on either side of a word's hyphen: look past it.
            b = i - 1
            while b >= 0 and tokens[b] == '_':
                b -= 1
            a = i + 1
            while a < len(tokens) and tokens[a] == '_':
                a += 1
            joined_before = b >= 0 and tokens[b] == '--'
            joined_after = a < len(tokens) and tokens[a] == '--'
            kind = {(False, False): 'single', (False, True): 'begin', (True, True): 'middle',
                    (True, False): 'end'}[(joined_before, joined_after)]
            out.append(('word', t, kind))
        i += 1
    return out


def note_tokens(tokens):
    """Note tokens to [(bar, [note dict])] (the forms are in this module's text)."""
    bars, cur = [], None
    for t in tokens:
        if t.startswith('@'):
            cur = (int(t[1:]), [])
            bars.append(cur)
            continue
        m = re.match(r'(r|R|u|x|[A-G](?:#|b)?\d(?:\+[A-G](?:#|b)?\d)*):(\d+)(\.*)(t?)(~?)([!?]?)(/?)$', t)
        if not m or cur is None:
            raise SystemExit(f'cannot read note {t}')
        pitch, length, dots, trip, tie, courtesy, brk = m.groups()
        pitches = pitch.split('+')
        rest = pitch in ('r', 'R', 'u', 'x')
        cur[1].append(dict(pitch=None if rest else pitches[0], more=[] if rest else pitches[1:], unison=pitch == 'u',
                           hidden=pitch == 'x', bar_rest=pitch == 'R', length=int(length), dots=len(dots), triplet=bool(trip), tie=bool(tie),
                           courtesy=courtesy, beam_break=bool(brk)))
    return bars
