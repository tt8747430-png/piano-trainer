"""Each part from the main score as printed: its lines and pages, title frame, marks and tempo, and its words: a voice sings its own words where it has them, and elsewhere,
bar by bar, the words of the voice it moves with, as a copyist writes a part.

The sheet prints the words once for the voices that share them (between the staves, or under one staff). A part's
notes are its own where its voice has a syllable or holds one (its lyric line, its slur, a tie); every other run of
notes, between rests and its own syllables, takes the words of the voice whose notes start at the same moments over that
stretch: in song 1, bar 13, the tenors move with the sopranos and take their words, the altos with the basses' echo
and take theirs; in bar 38 the tenors sing their own "Miel Divin", then the sopranos' "ru-gă". Where no voice moves
exactly with it, a run takes the words of the voice whose syllables all fall on its notes, the most syllables first,
and the notes left over look to the others; a word comes whole from one voice. A note tied on takes no syllable, and a syllable taken over several notes
is slurred, as a vocal part's melismas are. Where the main score has no words in a bar,
the part keeps the words it was built with (a voice's own practice file may have them)."""

import copy
import os
import re
import xml.etree.ElementTree as ET
from fractions import Fraction

import spec
from common import ORDER, hide, main_name, read_mscz, staves, xml_bytes
from engrave import bar_numbers, beamed_from, sung_bars, triplets_flagged, unbeam
from slurs import add_slur, copy_slurs, one_slur_each, plain_slurs, slur_pairs, staff_events, tied_on


def events(staff, voice):
    """A voice's chords and rests in order: (element, moment, bar index)."""
    return staff_events(staff, voice)


def held_until(chord, t):
    """Where a voice's own syllable stops being held: the end of its lyric line, or of a slur from its chord."""
    end = t
    for ly in chord.findall('Lyrics'):
        f = ly.findtext('ticks_f')
        if f:
            end = max(end, t + Fraction(f))
    for sp in chord.findall("Spanner[@type='Slur']/next/location/fractions"):
        end = max(end, t + Fraction(sp.text))
    return end


def shape(chord):
    """A chord's written length: its duration and dots."""
    return chord.findtext('durationType'), chord.findtext('dots')


def nearest(track, tracks):
    """The other voices in the order a part looks to them: its staff's other voice, then the nearer staves."""
    return sorted((t for t in tracks if t != track), key=lambda t: (abs(t // 4 - track // 4), t // 4, t % 4))


def join_syllables(ly, t, later):
    """A syllable with the rest of its word that its verse sings on notes the part does not strike, sung on its one
    note, joined by a hyphen ("de-a")."""
    no = ly.findtext('no') or '0'
    for e, u in later:
        nx = next((x for x in e.findall('Lyrics') if (x.findtext('no') or '0') == no), None)
        if nx is None:
            continue
        before = ly.findtext('syllabic') or 'single'
        after = nx.findtext('syllabic') or 'single'
        more = ''.join(nx.find('text').itertext()) if nx.find('text') is not None else ''
        if before not in ('begin', 'middle') or not more:
            return  # only the rest of the word it began (song 51's altos hold "Sfânt" under the sopranos' "iz-")
        text = ly.find('text')
        last = text[-1] if len(text) else None  # an italic syllable's words are in its <i>
        if last is not None:
            last.text = (last.text or '') + '-' + more
        else:
            text.text = (text.text or '') + '-' + more
        starts, ends = before in ('single', 'begin'), after in ('single', 'end')
        kind = {(True, True): 'single', (True, False): 'begin', (False, True): 'end', (False, False): 'middle'}
        for x in ly.findall('syllabic'):
            ly.remove(x)
        if kind[starts, ends] != 'single':
            ET.SubElement(ly, 'syllabic').text = kind[starts, ends]
        for x in ly.findall('ticks_f') + ly.findall('ticks'):
            ly.remove(x)
        f = nx.find('ticks_f')
        if f is not None:
            ET.SubElement(ly, 'ticks_f').text = str(u + Fraction(f.text) - t)


def part_words(main_staffs, part_staff, track, apart=(), by_time=False, verse_slurs=False, borrow=None):
    """Rewrites a part's words from the main score; returns the chords given another voice's syllables. Staves in
    `apart` (a solo staff, for a choir voice's part) lend it no words: a choir voice never sings the soloist's."""
    voices = {}
    for si, st in enumerate(main_staffs):
        if si in apart and si != track // 4:
            continue
        for v in range(4):
            ev = [(el, t, k) for el, t, k in events(st, v) if el.tag == 'Chord']
            if ev:
                voices[si * 4 + v] = ev
    # bars with words in the main score, and bars a syllable is held through (song 99, bars 20–21: "fi," held over
    # two bars that strike no syllable; the part's own words from its build must not stay there)
    worded_bars = set()
    for ev in voices.values():
        for el, t, k in ev:
            if el.find('Lyrics') is not None:
                end = held_until(el, t)
                worded_bars |= {kk for e, u, kk in ev if t <= u <= end}
    own = {t: el for el, t, k in voices.get(track, [])}
    part = events(part_staff, 0)
    # the voice's own slurs (the sheet's): the notes after a slur's first are held
    slurred = set()
    # a note the staff's other voice strikes at the same pitch with a new syllable (one head, two stems) holds
    # nothing, though a slur ends on it: a phrase's arc (Cantarea cantarilor, bars 17–18: the altos' C to the shared
    # B flat of "Doam-")
    mate = {t: el for el, t, k in voices.get(track ^ 1, []) if el.find('Lyrics') is not None and not tied_on(el)}
    shared = {t for el, t, k in voices.get(track, []) if t in mate
              and {n.findtext('pitch') for n in el.findall('Note')} == {n.findtext('pitch') for n in mate[t].findall('Note')}}
    # a dashed slur holds in some verses only (men's 4, bar 16: verse 3's "vom"), so it holds no note by itself: each
    # verse's words there come from the voice the part moves with
    # with `verse-slurs`, a slur the staff-mate shares, its own words singing on under it in some verse, holds only
    # the verses that hold (song 1, bar 79: verse 1 "ne-în" where verse 2 holds "ne___"): each verse's words come
    # from the mate, as under a dashed slur
    staff = main_staffs[track // 4]
    mate_pairs = {(a, b) for a, b, d in slur_pairs(staff, (track % 4) ^ 1, True)} if verse_slurs else set()
    mate_sung = {t for el, t, k in voices.get(track ^ 1, []) if el.find('Lyrics') is not None and not tied_on(el)}
    for t0, t1, dashed in (slur_pairs(staff, track % 4, True) if track in voices else []):
        if (t0, t1) in mate_pairs and any(t0 < t <= t1 for t in mate_sung):
            continue
        if not dashed:
            slurred |= {t for el, t, k in part if t0 < t <= t1 and t not in shared}
    # the part's notes that are its own voice's: a syllable of its own, or held under one (to its last note)
    mine, held = {}, Fraction(-1)
    for el, t, k in part:
        o = own.get(t)
        if o is not None and o.find('Lyrics') is not None:
            mine[t] = o
            held = held_until(o, t)
        elif el.tag == 'Chord' and (t <= held or tied_on(el) or t in slurred):
            mine[t] = None
    # the rest, in runs between rests, own syllables and bar lines: each takes the words of the voice it moves with
    runs, run = [], []
    for el, t, k in part:
        if el.tag == 'Rest' or mine.get(t) is not None:
            if run:
                runs.append(run)
            run = []
        if el.tag == 'Chord' and t not in mine:
            run.append((el, t, k))
    if run:
        runs.append(run)
    take, take_from, joined = {}, {}, {}
    if borrow:
        # `part-words:` bars where the part sings a named voice's words at its own notes' moments, where the runs
        # would take another's (song 28, bar 15: the altos with the men's "Sa-tan cu-rând", not the sopranos')
        kept = []
        for run in runs:
            piece = []
            for el, t, k in run:
                if k in borrow and borrow[k] in voices:
                    src = next((e for e, u, kk in voices[borrow[k]] if u == t), None)
                    if src is not None and src.find('Lyrics') is not None:
                        take[t], take_from[t] = src, borrow[k]
                    if piece:
                        kept.append(piece)
                    piece = []
                else:
                    piece.append((el, t, k))
            if piece:
                kept.append(piece)
        runs = kept
    bars_of = {o: {t: k for el, t, k in ev} for o, ev in voices.items()}

    def bar_of(o, t):
        return bars_of[o][t]

    queue = [(run, set()) for run in runs]
    while queue:
        run, tried = queue.pop(0)
        moments = {t for el, t, k in run}
        lo, hi = run[0][1], run[-1][1]
        exact, partial, aligned, sequence = None, None, None, None
        for other in nearest(track, voices):
            if other in tried:
                continue
            inside = {t: el for el, t, k in voices[other] if lo <= t <= hi}
            words = {t for t, el in inside.items() if el.find('Lyrics') is not None}
            if not words:
                continue
            starts = {t for t, el in inside.items() if not tied_on(el)}
            if starts == moments:
                # of the voices that strike with it, the one whose notes are as long as its own (Colinde's
                # "Bucurați-vă", bar 20: the tenors' half holds the sopranos' "lui", not the basses' quarter "Dom")
                exact = exact or (other, inside)
                if all(shape(inside[t]) == shape(el) for el, t, k in run):
                    exact = (other, inside)
                    break
                continue
            if words <= moments and (partial is None or len(words) > len(partial[2])):
                partial = (other, inside, words)
            if by_time and moments <= starts and not words <= moments and aligned is None:
                # a note struck at the moment of each of its notes, and syllables between them: each note takes the
                # one sung at its moment, or holds the one held there (the men's "Îngeri mii": the basses' quarters under the tenors' eighths numbered the
                # tenors' syllables over the whole song, and taken in order every word from bar 3 fell a note late)
                aligned = (other, inside)
            if len(words) == len(moments) and sequence is None:
                # the same words in its own rhythm: one syllable to each of its notes, in order
                sequence = (other, dict(zip(sorted(moments), (inside[t] for t in sorted(words)))))
        bars = {}
        for item in run:
            bars.setdefault(item[2], []).append(item)
        mate = nearest(track, voices)[0]
        mate_words = any(el.find('Lyrics') is not None for el, t, k in voices.get(mate, []) if lo <= t <= hi)
        if not exact and len(bars) > 1 and mate_words and mate not in tried and (partial is None or partial[0] != mate):
            # no voice moves with the whole run and the staff's other voice sings words in it: each bar finds its own
            # (song 22, bar 9: the basses' own words after bars the tenors sang with the sopranos)
            queue += [(b, tried) for b in bars.values()]
            continue
        chosen = exact or (partial[:2] if partial else None) or aligned or sequence
        if not chosen:
            # No voice fits the whole run (song 11: the altos' line runs unbroken from the first bar to the last):
            # it is tried again bar by bar, and within a bar each note takes the syllable another voice sings at its
            # moment, the nearest voice first.
            if len(bars) > 1:
                queue += [(b, tried) for b in bars.values()]
                continue
            for el, t, k in run:
                for other in nearest(track, voices):
                    src = next((e for e, u, kk in voices[other] if u == t), None)
                    if src is not None and src.find('Lyrics') is not None:
                        take[t], take_from[t] = src, other
                        # syllables that voice strikes before the part's next note, in the bar: sung on this one
                        # (men's "Îngeri mii", bar 3: the basses' quarter under the tenors' "de-a", two eighths)
                        nxt = min((u for e, u, kk in part if u > t and not (u in mine and mine[u] is None)), default=None)
                        if by_time:
                            joined[t] = (src, [(e, u) for e, u, kk in voices[other] if t < u and kk == k
                                               and (nxt is None or u < nxt) and e.find('Lyrics') is not None])
                        break
            continue
        other, source = chosen
        covered, until = set(), Fraction(-1)
        for t in sorted(source):
            el = source[t]
            if el.find('Lyrics') is not None and t in moments:
                take[t] = el
                take_from[t] = other
                if chosen is aligned:
                    nxt = min((u for e, u, kk in part if u > t and not (u in mine and mine[u] is None)), default=None)
                    joined[t] = (el, [(e, u) for u, e in sorted(source.items())
                                      if t < u and bar_of(other, u) == bar_of(other, t)
                                      and (nxt is None or u < nxt) and e.find('Lyrics') is not None])
                covered.add(t)
                until = held_until(el, t) if chosen is not sequence else t
            elif t <= until or tied_on(el):
                covered.add(t)
        # notes this voice neither sings words on nor holds look to the other voices again
        rest, part_run = [], []
        for item in run:
            if item[1] in covered:
                if part_run:
                    rest.append(part_run)
                part_run = []
            else:
                part_run.append(item)
        if part_run:
            rest.append(part_run)
        queue += [(r, tried | {other}) for r in rest]
    # a bar whose struck notes are left partly without words, where the voice it takes words from sings as many
    # syllables in that bar: one to each note, in order (song 69, bar 7: the tenors' two quarters under the sopranos'
    # dotted quarter and eighth, "uit iu-")
    by_bar = {}
    for el, t, k in part:
        if el.tag == 'Chord' and not tied_on(el) and t not in mine:
            by_bar.setdefault(k, []).append(t)
    for k, ts in by_bar.items():
        if len(ts) < 2 or all(t in take for t in ts):
            continue
        sources = {take_from[t] for t in ts if t in take_from}
        if len(sources) != 1:
            continue  # only the one voice the bar already sings with (another voice's words are not borrowed)
        other = sources.pop()
        sung = [el for el, t, kk in voices.get(other, []) if kk == k and el.find('Lyrics') is not None]
        if len(sung) == len(ts):
            for t, el in zip(ts, sung):
                take[t], take_from[t] = el, other
    # whole words from one voice: a syllable that continues a word takes the word's earlier syllables from the same
    # voice, where that voice sings them on the part's notes (song 1, bar 15: the altos' "lă-u", not "lău u")
    order = [t for el, t, k in part if el.tag == 'Chord' and t not in mine]
    sung = {other: {t: el for el, t, k in ev if el.find('Lyrics') is not None} for other, ev in voices.items()}
    for i, t in enumerate(order):
        el = take.get(t)
        if el is None or el.find('Lyrics/syllabic') is None or el.findtext('Lyrics/syllabic') not in ('middle', 'end'):
            continue
        other, j = take_from[t], i - 1
        while j >= 0 and order[j] in take and take_from[order[j]] != other and order[j] in sung[other]:
            take[order[j]], take_from[order[j]] = sung[other][order[j]], other
            if sung[other][order[j]].findtext('Lyrics/syllabic') not in ('middle', 'end'):
                break
            j -= 1

    copied = set()
    last_from = None
    for el, t, k in part:
        if el.tag != 'Chord' or k not in worded_bars:
            continue  # the main score has no words here: the part keeps its own (from a voice's own file)
        for ly in el.findall('Lyrics'):
            el.remove(ly)
        src = mine.get(t) or take.get(t)
        if src is None and tied_on(el) and last_from is not None:
            # a tied note where the voice it moves with sings a verse on (a dashed tie: song 11, bar 20, "în-chi-na")
            # (only where that voice's own note is tied there too: a voice that strikes a new note sings its own
            # syllable, which the part's held note does not take; song 34, bar 5)
            src = next((e for e, u, kk in voices[last_from] if u == t and e.find('Lyrics') is not None
                        and tied_on(e)), None)
        if src is None:
            continue
        # the voice the part last moved with; none after a syllable of its own (a tie after it holds that syllable)
        if src is mine.get(t):
            last_from = None
        elif t in take_from:
            last_from = take_from[t]
        if src is take.get(t):
            copied.add(id(el))
        at = next((i for i, c in enumerate(el) if c.tag == 'Note'), len(el))
        for ly in src.findall('Lyrics'):
            ly = copy.deepcopy(ly)
            for p in ly.findall('placement'):
                ly.remove(p)  # a part's words stand under its own staff
            if t in joined and joined[t][0] is src:
                join_syllables(ly, t, joined[t][1])
            el.insert(at, ly)
            at += 1
    # A syllable taken from another voice holds its line only until the part's own next syllable, in any verse (the
    # sopranos hold "cit," while the altos sing on: song 9, bar 17, the altos' "cit," then "ești fe-ri-cit!").
    own_at = {t for t, o in mine.items() if o is not None}
    chords = [(el, t) for el, t, k in part if el.tag == 'Chord' and not tied_on(el)]
    for i, (el, t) in enumerate(chords):
        if id(el) not in copied:
            continue
        for ly in el.findall('Lyrics'):
            f = ly.find('ticks_f')
            if f is None:
                continue
            nxt = next((u for e, u in chords[i + 1:] if u in own_at and e.find('Lyrics') is not None), None)
            if nxt is None or t + Fraction(f.text) < nxt:
                continue
            last = max((u for e, u in chords[i + 1:] if u < nxt), default=None)
            if last is None:
                ly.remove(f)
            else:
                f.text = str(last - t)
    return copied


def melismas(part_staff, copied, unslurred=(), wordless=()):
    """A slur over each syllable the part sings across several notes, where it took the syllable from another
    voice (its own syllables have their slurs from the score). A bar it sings without words ends the syllable before
    it (Sprijin mi-e Hristos, bar 48: "sus" is not held over the men's line under verse 3)."""
    run = []

    def close():
        if len(run) > 1 and id(run[0][0]) in copied and run[0][0].find("Spanner[@type='Slur']/next") is None \
                and run[0][2] not in unslurred:
            add_slur(run[0][0], run[-1][0], run[-1][1] - run[0][1])

    for el, t, k in staff_events(part_staff, 0):
        if k in wordless:
            close()
            run = []
            continue
        if el.tag == 'Rest' or el.find('Lyrics') is not None:
            close()
            run = [(el, t, k)] if el.tag == 'Chord' else []
        elif tied_on(el):
            continue
        elif run:
            run.append((el, t, k))
    close()


def layout(main_staff, part_staff):
    """A part's lines and pages as the main score's: the same bars start each line and page, the same numbers."""
    for mm, pm in zip(main_staff.findall('Measure'), part_staff.findall('Measure')):
        for b in pm.findall('LayoutBreak'):
            pm.remove(b)
        for i, b in enumerate(mm.findall('LayoutBreak')):
            pm.insert(i, copy.deepcopy(b))
        # a bar's number hidden or shown as the score's (`unnumbered`)
        for b in pm.findall('measureNumberMode'):
            pm.remove(b)
        for b in mm.findall('measureNumberMode'):
            pm.insert(0, copy.deepcopy(b))


def system_marks(main_staff, part_staff):
    """The score's endings, Fine and D.C. or D.S. marks and tempo marks in the part, at the same bars (song 40): they
    stand on the score's top staff alone, so a part from any other staff had none."""
    def bare(el):
        el = copy.deepcopy(el)
        for e in list(el.iter()):
            for x in e.findall('eid') + e.findall('linkedTo'):
                e.remove(x)
        return el
    for mm, pm in zip(main_staff.findall('Measure'), part_staff.findall('Measure')):
        for el in pm.findall('Marker') + pm.findall('Jump'):
            pm.remove(el)
        pv = pm.find('voice')
        for el in [x for x in pv if x.tag == 'Spanner' and x.get('type') == 'Volta']:
            pv.remove(el)
        at = next((i for i, x in enumerate(pm) if x.tag == 'voice'), len(pm))
        for el in mm.findall('Marker') + mm.findall('Jump'):
            pm.insert(at, bare(el))
            at += 1
        # and the score's tempo marks at a bar's start, so every part plays and prints at the score's tempo (only the
        # part of the top staff's voice had them)
        for x in list(pv):
            if x.tag in ('Chord', 'Rest', 'location'):
                break
            if x.tag == 'Tempo':
                pv.remove(x)
        mv = mm.find('voice')
        head = [x for x in mv if x.tag == 'Spanner' and x.get('type') == 'Volta']
        for x in mv:
            if x.tag in ('Chord', 'Rest', 'location'):
                break
            if x.tag == 'Tempo':
                head.append(x)
        for i, el in enumerate(head):
            pv.insert(i, bare(el))


MARKS = ('Dynamic', 'StaffText', 'SystemText', 'Expression', 'RehearsalMark', 'Fermata')


def marks_of(staff, voice):
    """A voice's marks with the moment each stands at: dynamics, texts, hairpins and fermatas."""
    at = {id(el): t for el, t, k in staff_events(staff, voice)}
    out = []
    for m in staff.findall('Measure'):
        vs = m.findall('voice')
        if voice >= len(vs):
            continue
        pending = []
        for el in vs[voice]:
            if el.tag in MARKS or (el.tag == 'Spanner' and el.get('type') == 'HairPin'):
                pending.append(el)
            elif el.tag in ('Chord', 'Rest') and id(el) in at:
                out += [(at[id(el)], x) for x in pending]
                pending = []
    return out


def mark_key(el):
    """A dynamic or hairpin as itself, wherever it is placed: printed over the top staff and again under the
    part's own (men's "Sus pe boltă": the basses' mf and hairpin), the part prints it once."""
    el = copy.deepcopy(el)
    for x in el.iter():
        for e in x.findall('placement') + x.findall('eid') + x.findall('linkedTo'):
            x.remove(e)
    return ET.tostring(el)


def marks(main_staffs, part_staff, track):
    """The part's marks as the score's: the dynamics, hairpins, texts and rehearsal marks printed for the system
    (the top staff's, and its own staff's), and the fermatas over its own voice or printed once for its staff."""
    for v in part_staff.iter('voice'):
        for el in list(v):
            if el.tag in MARKS or (el.tag == 'Spanner' and el.get('type') == 'HairPin'):
                v.remove(el)
    wanted, seen = [], set()
    own = (main_staffs[track // 4], track % 4)
    sources = [(main_staffs[0], 0), (main_staffs[track // 4], 0), own]
    # a top staff's text naming its own voices, where this part's staff prints a text of its own at the same
    # moment, is the top staff's alone (men's "O, Te privim": "T.1.div." over the tenors, "B.1.div." under the
    # basses, bar 64; men's 32's "Ten.1+Ten.2 versurii"); a word for everyone ("liber", "Craciun") stays
    own_texts = {t for t, el in marks_of(main_staffs[track // 4], 0) if el.tag == 'StaffText'} if track >= 4 else set()
    names_voices = re.compile(r'\b(?:Ten|Sop|Alt|T|S|A)\.\s*\d|\b(?:Ten|Sop)\b')
    for st, v in dict.fromkeys(sources):
        for t, el in marks_of(st, v):
            if el.tag == 'Fermata' and (st, v) != own:
                continue
            if (st is main_staffs[0] and track >= 4 and el.tag == 'StaffText' and t in own_texts
                    and names_voices.search(''.join(el.find('text').itertext()))):
                continue
            # a word printed over the top staff and again at its own staff (men's 20's "rit.") once in the part
            words = el.find('text') if el.tag in ('StaffText', 'SystemText', 'Expression') else None
            key = (t, ''.join(words.itertext()).strip()) if words is not None else (t, mark_key(el))
            if key not in seen:
                seen.add(key)
                wanted.append((t, el))
    # A fermata printed once over a staff (above its upper voice or below its lower) holds both its voices: the
    # voice without one of its own takes it, where it sings or rests at that moment too.
    held = {t for t, el in wanted if el.tag == 'Fermata'}
    mate = own[1] ^ 1  # the staff's other voice of the pair (voices 3 and 4 pair as 1 and 2 do)
    for t, el in marks_of(own[0], mate):
        if el.tag == 'Fermata' and t not in held:
            held.add(t)
            wanted.append((t, el))
    slot = {t: el for el, t, k in staff_events(part_staff, 0)}
    parent = {id(c): v for v in part_staff.iter('voice') for c in v}
    # the part's notes given a fermata: one each, its own or its staff-mate's
    crowned = {id(slot[t]) for t, el in wanted if el.tag == 'Fermata' and t in slot}
    for t, el in wanted:
        target = slot.get(t)
        if target is None and el.tag == 'Fermata':
            # a fermata over its staff-mate's note struck while this part holds one struck before it (In această zi
            # de sărbătoare, bar 38: the second tenors' dotted half under the first tenors' held E) goes on the
            # part's held note
            before = [x for x in slot if x <= t]
            target = slot[max(before)] if before else None
            if target is None or id(target) in crowned:
                continue
            crowned.add(id(target))
        if target is None:
            continue
        v = parent[id(target)]
        el = copy.deepcopy(el)
        for e in el.findall('eid') + el.findall('linkedTo'):
            el.remove(e)
        if el.tag == 'Fermata' and el.find('subtype') is not None:
            el.find('subtype').text = 'fermataAbove'  # a part's one voice: over the staff
        v.insert(list(v).index(target), el)


def articulations(main_staffs, part_staff, track):
    """The part's articulations (tenuto) as its voice's in the score, placed over its one voice (song 41)."""
    own = {tt: el for el, tt, k in staff_events(main_staffs[track // 4], track % 4) if el.tag == 'Chord'}
    for el, tt, k in staff_events(part_staff, 0):
        if el.tag != 'Chord':
            continue
        for a in el.findall('Articulation'):
            el.remove(a)
        src = own.get(tt)
        for a in (src.findall('Articulation') if src is not None else []):
            a = copy.deepcopy(a)
            for e in a.findall('eid') + a.findall('linkedTo'):
                a.remove(e)
            sub = a.find('subtype')
            if sub is not None:
                sub.text = sub.text.replace('Below', 'Above')
            el.insert(0, a)


def header(main_score, part_score, name, spatium):
    """The part's title frame as the score's (title, composer, words' author), with the part's name; the frame grows
    where the words' author runs over several lines up to its top, so the name stands above them (song 100's four)."""
    main_box = next(main_score.iter('VBox'), None)
    box = next(part_score.iter('VBox'), None)
    if main_box is None or box is None:
        return
    for t in box.findall('Text'):
        box.remove(t)
    if main_box.find('height') is not None:
        # the score's frame height (a subtitle of several lines, song 45)
        h = box.find('height')
        if h is None:
            h = ET.SubElement(box, 'height')
        h.text = main_box.findtext('height')
    for t in main_box.findall('Text'):
        t = copy.deepcopy(t)
        # the style's alignment for each text (the words' author at the bottom left, under the part's name), never
        # a file's own (song 9's "left,top" put it over the part's name); a text moved where the sheet prints it
        # keeps its offset
        for e in t.findall('eid') + t.findall('linkedTo') + t.findall('align'):
            t.remove(e)
        box.append(t)
    label = ET.SubElement(box, 'Text')
    ET.SubElement(label, 'style').text = 'instrument_excerpt'
    ET.SubElement(label, 'text').text = name
    poet = next((t.findtext('text') or '' for t in main_box.findall('Text') if t.findtext('style') == 'poet'), '')
    need = (poet.count('\n') + 2) * 10 * 0.3528 * 1.2 / spatium  # its lines and the name's, 10 pt each, in spaces
    h = box.find('height')
    if h is None:
        h = ET.SubElement(box, 'height')
        h.text = '10'
    if float(h.text) < need:
        h.text = f'{need:.1f}'


def apply(files, spec):
    """Every part of a made file (its members by name) made from its main score: its lines and pages, its title
    frame, its marks, its tempo shown or hidden and its eighths flagged or beamed as the score's, its words; for a song matched to its sheet, its slurs
    too: its voice's slurs in the score, and a slur over each syllable it takes from another voice and holds."""
    main_score = ET.fromstring(files[main_name(files)]).find('Score')
    main = staves(main_score)
    owner = [(p.get('id'), sd.findtext('eid')) for p in main_score.findall('Part') for sd in p.findall('Staff')]
    for n in list(files):
        if not (n.startswith('Excerpts/') and n.endswith('.mscx')):
            continue
        root = ET.fromstring(files[n])
        score = root.find('Score')
        tl = score.find('Tracklist')
        if tl is None:
            continue
        part = staves(score)[0]
        track = int(tl.get('sTrack'))
        # The part's instrument is the score's instrument its voice belongs to, by id, as MuseScore makes a part from
        # a voice: under another id MuseScore adds that instrument, the whole staff, to the part when it opens it.
        score.find('Part').set('id', owner[track // 4][0])
        ipi = score.find('initialPartId')
        if ipi is None:
            ipi = ET.Element('initialPartId')
            score.insert(list(score).index(tl), ipi)
        ipi.text = owner[track // 4][0]
        # its staff linked to the score's staff, by the staff definition's element id, as MuseScore links them
        sdef = score.find('Part').find('Staff')
        link = sdef.find('linkedTo')
        if link is None:
            link = ET.Element('linkedTo')
            at = list(sdef).index(sdef.find('eid')) + 1 if sdef.find('eid') is not None else 0
            sdef.insert(at, link)
        link.text = owner[track // 4][1]
        # Its voice map as MuseScore reads it on opening: MuseScore 4.7 applies a part's Tracklist before it ties the
        # part's staff to its own staff of the score, against the score's first staff, so the voice is given by its
        # place within its staff (the basses, voice 2 of the second staff: sTrack 1). Opened, the part shows that
        # voice of its own staff, and MuseScore saves it as sTrack 5. (A file MuseScore saved this way loses the
        # choice on its next opening, MuseScore's own fault; the part still prints only its voice, as stored.)
        tl.set('sTrack', str(track % 4))
        matched = spec['matched']
        # Its bars counted as the score's (a pickup the sheet counts as bar 1 is counted in the part too).
        for pm, sm in zip(part.findall('Measure'), main[0].findall('Measure')):
            # and numbered as the score's (a line starting mid-bar carries the bar's number: men's 10)
            for tag in ('irregular', 'noOffset'):
                for el in pm.findall(tag):
                    pm.remove(el)
                if sm.find(tag) is not None:
                    pm.insert(list(pm).index(pm.find('eid')) + 1 if pm.find('eid') is not None else 0,
                              copy.deepcopy(sm.find(tag)))
        layout(main[0], part)
        system_marks(main[0], part)
        header(main_score, score, score.findtext('name') or n.split('/')[1].split('_', 1)[1].replace('_', ' '),
               float(spec.get('spatium') or 1.5))
        marks(main, part, track)
        articulations(main, part, track)
        if not spec.get('beams'):
            unbeam([part], sung_bars(main, spec, track // 4), beamed_from(main, spec, track // 4),
                   triplets_flagged(main, spec), spec.get('beamed_sixteenths', False))
        if spec['hide_tempo']:
            for tempo in score.iter('Tempo'):
                hide(tempo)
        if matched:
            # its own slurs, and where it sings in unison (its notes written only in the staff's other voice, `u:`)
            # the slurs of that voice's notes it sings (song 102, bar 5: the dashed slur over the women's unison)
            staff, own = main[track // 4], track % 4
            sung = {t for el, t, k in staff_events(staff, own) if el.tag == 'Chord'}
            mine = slur_pairs(staff, own, True)
            shared = [sl for v in (0, 1) if v != own for sl in slur_pairs(staff, v, True)
                      if not any(sl[0] <= t <= sl[1] for t in sung)
                      and not any(a <= sl[1] and sl[0] <= b for a, b, d in mine)]
            copy_slurs(part, mine + shared)
        # the solo staff is the score's last until compose.solo_on_top moves it
        nums = bar_numbers(main[0].findall('Measure'), spec.get('count_pickup'))
        borrow = {}
        for bars, name in spec.get('part_words', {}).get(score.findtext('name') or '', []):
            names = next(ns for ns in ORDER.values() if name in ns)
            borrow.update({k: names.index(name) // 2 * 4 + names.index(name) % 2 for k, n in enumerate(nums) if n in bars})
        copied = part_words(main, part, track, {len(main) - 1} if spec.get('solo') else (),
                            spec.get('words_by_time', False), spec.get('verse_slurs', False), borrow)
        # bars the sheet prints no words for this voice: whatever another voice sings there is not its
        silent = spec.get('wordless', {}).get(score.findtext('name') or '', set())
        wordless = {k for k, n in enumerate(nums) if n in silent}
        for k, m in enumerate(part.findall('Measure')):
            if k in wordless:
                for chord in m.iter('Chord'):
                    for ly in chord.findall('Lyrics'):
                        chord.remove(ly)
                copied -= {id(ch) for ch in m.iter('Chord')}
        if matched:
            melismas(part, copied, {k for k, n in enumerate(nums) if n in spec.get('unslurred', ())}, wordless)
            one_slur_each(part)
        files[n] = xml_bytes(root)


def check(files, wordless=None):
    """What a part's words get wrong, verse by verse: a note that neither starts a syllable nor is held (by a tie, a
    slur or its syllable's line), and a slur over a note where every verse starts a new syllable (a slur for one
verse's held syllable, where another sings on, stands). Bars a part sings without words (`wordless:`) are left
out."""
    main = staves(ET.fromstring(files[main_name(files)]).find('Score'))
    nums = bar_numbers(main[0].findall('Measure'))
    problems = []
    for n in sorted(files):
        if not (n.startswith('Excerpts/') and n.endswith('.mscx')):
            continue
        name = n.split('/')[1].split('_', 1)[1].replace('_', ' ')
        part = staves(ET.fromstring(files[n]).find('Score'))[0]
        plain_slurs(part)
        silent = (wordless or {}).get(name, set())
        verses = {ly.findtext('no') or '0' for ly in part.iter('Lyrics')}
        if not verses and any(True for st in main for _ in st.iter('Lyrics')):
            problems.append((name, 1, '0', 'no words at all, where the score has words'))
        for verse in sorted(verses):
            held_any, slur_start, slur_end, started, hyphen = (Fraction(-1),) * 3 + (False, False)
            for el, t, k in events(part, 0):
                if el.tag == 'Rest' or nums[k] in silent:
                    held_any, started, hyphen = Fraction(-1), False, False
                    continue
                mine = [ly for ly in el.findall('Lyrics') if (ly.findtext('no') or '0') == verse]
                if el.findall('Lyrics'):
                    started = True
                if mine:
                    every = {ly.findtext('no') or '0' for ly in el.findall('Lyrics')} == verses
                    if slur_start < t <= slur_end and every:
                        problems.append((name, nums[k], verse, 'a slur over a new syllable'))
                elif verse == '0' and not el.findall('Lyrics') and not tied_on(el) and \
                        not (t <= held_any or t <= slur_end) and started and not hyphen:
                    problems.append((name, nums[k], verse, 'a note with no syllable in any verse, not held'))
                if el.findall('Lyrics'):
                    held_any = max([held_any] + [held_until(el, t)])
                    # A syllable held up to its hyphen, with no line or slur (`Pri| _ -- ier`, men's 8, bar 25).
                    hyphen = any(ly.findtext('syllabic') in ('begin', 'middle') for ly in el.findall('Lyrics'))
                for f in el.findall("Spanner[@type='Slur']/next/location/fractions"):
                    slur_start, slur_end = t, max(slur_end, t + Fraction(f.text))
    return problems


def report(path):
    problems = check(read_mscz(path), spec.read(os.path.dirname(path)).get('wordless'))
    for name, bar, verse, what in problems:
        print(f'{name} bar {bar}, verse {int(verse) + 1}: {what}')
    print(f'{len(problems)} problems')
