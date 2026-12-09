"""The song's full score in MusicXML, corrected before its voices are split, so every part carries it: the notes
entered from the sheet, its repeats and tempo, and its words."""

import copy
import xml.etree.ElementTree as ET
from fractions import Fraction

from common import ORDER, TYPES
from spec import note_tokens
from words import Tied, place


def default_place(score, kind, name):
    """Where a voice goes on the choir's two staves: the upper pair on the first, the lower on the second, the
    higher voice of each pair voice 1. Returns (part index, staff, voice) in MusicXML terms."""
    i = ORDER[kind].index(name)
    parts_ = score.findall('part')
    staff_pair, voice = i // 2, str(i % 2 + 1)
    if len(parts_) >= 2:
        return staff_pair, '1', voice
    return 0, str(staff_pair + 1), voice


def has_staves(score, part_index):
    """Whether a MusicXML part has more than one staff (its notes then name theirs)."""
    return max([int(x.text) for x in score.findall('part')[part_index].iter('staves')] or [1]) > 1


def duration(n):
    d = Fraction(4, n['length']) * (2 - Fraction(1, 2 ** n['dots']))
    return d * Fraction(2, 3) if n['triplet'] else d


def numbered(measures, count_pickup):
    """Each MusicXML measure's number as printed: a measure marked implicit (a pickup, or the second half of a split
    bar) shares the number before it, unless the sheet counts its pickup as bar 1."""
    nums, n = [], 0
    for k, m in enumerate(measures):
        if m.get('implicit') != 'yes' or (count_pickup and k == 0):
            n += 1
        # a pickup the sheet leaves unnumbered, written in as bar 0 (`@0`), keeps its 0
        nums.append(0 if k == 0 and m.get('number') == '0' and not count_pickup else max(n, 1))
    return nums


def tempo_mark(m, bpm, words):
    """A metronome mark (a quarter = `bpm`), its word before it where printed, at the start of measure `m`."""
    d = ET.Element('direction', placement='above')
    if words:
        ET.SubElement(ET.SubElement(d, 'direction-type'), 'words', {'font-weight': 'bold'}).text = words + '\u00a0'
    mt = ET.SubElement(ET.SubElement(d, 'direction-type'), 'metronome')
    ET.SubElement(mt, 'beat-unit').text = 'quarter'
    ET.SubElement(mt, 'per-minute').text = str(bpm)
    ET.SubElement(d, 'sound', tempo=str(bpm))
    at = next((k + 1 for k, el in enumerate(m) if el.tag == 'attributes'), 0)
    m.insert(at, d)


def structure_xml(score, spec):
    """The tempo, repeats, endings and double barlines as printed, in every part."""
    if spec.get('tempo'):
        found = False
        for d in score.iter('direction'):
            for pm in d.iter('per-minute'):
                pm.text = str(spec['tempo'])
                found = True
            for snd in d.findall('sound'):
                if snd.get('tempo'):
                    snd.set('tempo', str(spec['tempo']))
        if not found:
            # a song written in from its sheet (the template has no tempo mark): a quarter = the tempo printed
            tempo_mark(score.find('part').find('measure'), spec['tempo'], spec.get('tempo_words', ''))
    for bar, bpm, words in spec.get('tempo_changes', []):
        # a new tempo later in the song (song 82's Andante), in the first part
        measures = score.find('part').findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        tempo_mark(measures[nums.index(bar)], bpm, words)
    for bar, at in sorted(spec.get('splits', []), reverse=True):
        # a bar the sheet breaks over a line's end, its second part on the next line (song 42, bar 15)
        for part in score.findall('part'):
            measures = part.findall('measure')
            nums = numbered(measures, spec.get('count_pickup'))
            div = int(next(a.findtext('divisions') for a in part.iter('attributes') if a.findtext('divisions')))
            split_bar(part, measures[nums.index(bar)], at * 4, div, bar in spec.get('counted_splits', ()))
    for bar, at, fifths in spec.get('split_key_changes', []):
        # a key signature from a split bar's second part (song 97: the second ending, then E flat)
        for part in score.findall('part'):
            measures = part.findall('measure')
            nums = numbered(measures, spec.get('count_pickup'))
            second = measures[nums.index(bar) + 1]
            at_ = second.find('attributes')
            if at_ is None:
                at_ = ET.Element('attributes')
                second.insert(0, at_)
            for k in at_.findall('key'):
                at_.remove(k)
            ET.SubElement(at_, 'key').append(ET.Element('fifths'))
            at_.find('key/fifths').text = str(fifths)
            at_.insert(0, at_.find('key')) if at_.find('divisions') is None else None
    for start, at, end, end_at in spec.get('repeats', []):
        # at, end_at: from a fraction of a whole note to beats (quarters)
        repeat_xml(score, spec, start, at * 4, end, end_at * 4)
    if spec.get('endings'):
        # the sheet's endings replace the file's own
        for bl in list(score.iter('barline')):
            for e in bl.findall('ending'):
                bl.remove(e)
        for m in score.iter('measure'):
            for bl in m.findall('barline'):
                if not len(bl) and bl.get('location') == 'left':
                    m.remove(bl)
    for ending in spec.get('endings', []):
        ending_xml(score, spec, *ending, closed=len(spec['endings']) == 1 or ending != spec['endings'][-1])
    for bar, (beats, beat_type, sym) in spec.get('time_changes', []):
        # a time signature where the sheet prints it: set in that bar, and a file's same signature a few bars later
        # (song 92's 3/4, which its file sets four bars late) left out
        for part in score.findall('part'):
            measures = part.findall('measure')
            nums = numbered(measures, spec.get('count_pickup'))
            k = nums.index(bar)
            at = measures[k].find('attributes')
            if at is None:
                at = ET.Element('attributes')
                measures[k].insert(0, at)
            for t in at.findall('time'):
                at.remove(t)
            tm = ET.Element('time', **({'symbol': sym} if sym else {}))
            ET.SubElement(tm, 'beats').text = str(beats)
            ET.SubElement(tm, 'beat-type').text = str(beat_type)
            at.insert(len([x for x in at if x.tag in ('divisions', 'key')]), tm)
            for m in measures[k + 1:]:
                t = m.find('attributes/time')
                if t is None:
                    continue
                if (t.findtext('beats'), t.findtext('beat-type')) == (str(beats), str(beat_type)):
                    m.find('attributes').remove(t)
                    continue
                break
    for bar, length in spec.get('bar_lengths', []):
        if length == 0:
            drop_bar(score, spec, bar)
        else:
            cut_bar(score, spec, bar, length * 4)
    for style, bars in (('light-light', spec.get('doubles', [])), ('light-heavy', spec.get('finals', []))):
        for bar, first in bars:
            for part in score.findall('part'):
                measures = part.findall('measure')
                nums = numbered(measures, spec.get('count_pickup'))
                bl = right_barline([m for m, n in zip(measures, nums) if n == bar][0 if first else -1])
                if bl.find('bar-style') is None:
                    bl.insert(0, ET.Element('bar-style'))
                    bl[0].text = style


def drop_bar(score, spec, bar):
    """A bar of rests the file has and the sheet does not print (song 92's empty last bar), left out; its right
    barline (the final one) goes to the bar before."""
    for part in score.findall('part'):
        measures = part.findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        m = [x for x, n in zip(measures, nums) if n == bar][-1]
        k = measures.index(m)
        if any(n.find('rest') is None for n in m.findall('note')):
            raise SystemExit(f'bar {bar} has notes: it cannot be left out')
        right = [b for b in m.findall('barline') if b.get('location', 'right') == 'right']
        if right and k:
            for b in measures[k - 1].findall('barline'):
                if b.get('location', 'right') == 'right':
                    measures[k - 1].remove(b)
            measures[k - 1].append(right[0])
        part.remove(m)


def cut_bar(score, spec, bar, length):
    """A bar printed shorter than its time (a pickup, the last bar after one): the rests past `length` (in quarters)
    dropped from every voice, each voice again from the bar's start, so MuseScore reads the bar as that long; a bar
    the file writes shorter than the sheet prints it (a pickup printed whole) gets rests before its notes."""
    for part in score.findall('part'):
        measures = part.findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        m = [x for x, n in zip(measures, nums) if n == bar][-1]
        div = int(next(a.findtext('divisions') for a in part.iter('attributes') if a.findtext('divisions')))
        t, keep, voices = Fraction(0), [], {}
        for el in list(m):
            m.remove(el)
            if el.tag == 'backup':
                t -= Fraction(int(el.findtext('duration')), div)
            elif el.tag == 'forward':
                t += Fraction(int(el.findtext('duration')), div)
            elif el.tag == 'note':
                if el.find('chord') is None:
                    t += Fraction(int(el.findtext('duration') or 0), div)
                voices.setdefault((el.findtext('staff') or '1', el.findtext('voice') or '1'), []).append(el)
            else:
                keep.append(el)
        # each voice to `length`: its rests after it dropped, and a pickup's rests before its notes (a file that
        # writes its pickup as a whole bar with a hidden rest first: song 32)
        size = lambda n: Fraction(int(n.findtext('duration') or 0), div) if n.find('chord') is None else 0
        # an entered unison is a rest not printed that the part sings (`u:`): a note here, never cut (men's 17, whose
        # second tenors' pickup is the first tenors' note)
        resting = lambda n: n.find('rest') is not None and n.get('unison') != 'yes'
        for key, ns in voices.items():
            if ns and all(resting(n) for n in ns) and sum(size(n) for n in ns) > length:
                # a voice silent through the bar (a whole-bar rest): one rest the bar's new length, so the bar is
                # short on every staff (song 39's men in its pickup)
                r = ns[0]
                r.find('duration').text = str(int(length * div))
                rest = r.find('rest')
                rest.attrib.pop('measure', None)
                for tag in ('type', 'dot'):
                    for el in r.findall(tag):
                        r.remove(el)
                del ns[1:]
                continue
            while sum(size(n) for n in ns) > length and resting(ns[-1]):
                ns.pop()
            while sum(size(n) for n in ns) > length and resting(ns[0]):
                ns.pop(0)
            gap = length - sum(size(n) for n in ns)
            if ns and gap > 0:
                # a pickup the sheet prints as a whole bar, its rests before the notes (men's 14: a half and an
                # eighth rest before the eighth), the longest first, as printed
                rests = []
                for name, q in (('whole', 4), ('half', 2), ('quarter', 1), ('eighth', Fraction(1, 2)),
                                ('16th', Fraction(1, 4))):
                    while gap >= q:
                        r = ET.Element('note')
                        ET.SubElement(r, 'rest')
                        ET.SubElement(r, 'duration').text = str(int(q * div))
                        if ns[0].find('voice') is not None:
                            ET.SubElement(r, 'voice').text = ns[0].findtext('voice')
                        ET.SubElement(r, 'type').text = name
                        if ns[0].find('staff') is not None:
                            ET.SubElement(r, 'staff').text = ns[0].findtext('staff')
                        rests.append(r)
                        gap -= q
                ns[:0] = rests
        for el in keep:
            if el.tag != 'barline':
                m.append(el)
        for k, ns in enumerate(voices.values()):
            if k:
                bk = ET.SubElement(m, 'backup')
                ET.SubElement(bk, 'duration').text = str(int(length * div))
            for n in ns:
                m.append(n)
        for el in keep:
            if el.tag == 'barline':
                m.append(el)


def right_barline(m):
    """A measure's right barline, made once and shared by a repeat and an ending that end there."""
    bl = m.find("barline[@location='right']")
    if bl is None:
        bl = ET.SubElement(m, 'barline', location='right')
    return bl


def ending_xml(score, spec, first, last, number, label, closed):
    """A first or second ending's bracket over its bars; the last is left open at its end, as printed. Written in
    the first part alone: MuseScore draws a part's ending over that part's staff, and a bracket in every part stood
    over each staff (songs 7 and 40)."""
    for part in score.findall('part')[:1]:
        measures = part.findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        a = measures[nums.index(first)]
        b = [m for m, n in zip(measures, nums) if n == last][-1]
        left = a.find("barline[@location='left']")
        if left is None:
            left = ET.Element('barline', location='left')
            a.insert(0, left)
        ET.SubElement(left, 'ending', number=number, type='start').text = f'{number}. {label}'.strip()  # "1.", as printed
        times = max(int(n) for n in number.split(', '))
        if times > 2:
            # a third or later ending (men's 29's "3. Coda", song 100's "4."): the repeat before it is played as
            # many times, or MuseScore leaves the repeat after two and skips the ending
            # in every part: MuseScore keeps the count of the last part read
            for each in score.findall('part'):
                ms = each.findall('measure')
                back = ms[measures.index(a) - 1].find("barline[@location='right']/repeat[@direction='backward']")
                if back is not None:
                    back.set('times', str(times))
        right = right_barline(b)
        rep = right.find('repeat')
        stop = ET.Element('ending', number=number, type='stop' if closed else 'discontinue')
        right.insert(list(right).index(rep) if rep is not None else len(right), stop)


def split_bar(part, first, at, div, counted=False):
    """A bar split at `at` (quarters from its start): what sounds from there on goes to a new bar after it, sharing
    its number (a repeat that starts inside a bar, or a bar the sheet breaks over a line's end); the new bar."""
    second = ET.Element('measure', number=first.get('number') + 'X', **({} if counted else {'implicit': 'yes'}))
    t = Fraction(0)
    keep, move = [], []
    els = list(first)
    for k, el in enumerate(els):
        if el.tag == 'forward' and el.find('voice') is None:
            # a forward names no voice when MuseScore writes it: it is the next note's
            nxt = next((n for n in els[k + 1:] if n.tag == 'note'), None)
            if nxt is not None:
                for tag in ('voice', 'staff'):
                    if nxt.find(tag) is not None:
                        ET.SubElement(el, tag).text = nxt.findtext(tag)
    for el in list(first):
        if el.tag == 'backup':
            t -= Fraction(int(el.findtext('duration')), div)
            continue
        if el.tag == 'forward':
            # a voice's unprinted rest goes with its voice's notes (song 56, bar 9: the altos enter an eighth in);
            # one across the split is cut in two
            d = Fraction(int(el.findtext('duration')), div)
            if t < at < t + d:
                tail = copy.deepcopy(el)
                el.find('duration').text = str(int((at - t) * div))
                tail.find('duration').text = str(int((t + d - at) * div))
                keep.append(el)
                move.append(tail)
            else:
                (move if t >= at else keep).append(el)
            t += d
            continue
        if el.tag == 'note':
            if el.find('chord') is None:
                start_t = t
                t += Fraction(int(el.findtext('duration') or 0), div)
            (move if start_t >= at else keep).append(el)
        elif el.tag in ('attributes', 'print'):
            keep.append(el)
        else:
            keep.append(el)
    for el in list(first):
        first.remove(el)
    def rebuild(m, els, length):
        # Notes in voice order, each voice from the bar's start.
        voices = {}
        for el in els:
            if el.tag in ('note', 'forward'):
                voices.setdefault((el.findtext('staff') or '1', el.findtext('voice') or '1'), []).append(el)
            else:
                m.append(el)
        for k, (key, ns) in enumerate(voices.items()):
            if k:
                bk = ET.SubElement(m, 'backup')
                ET.SubElement(bk, 'duration').text = str(int(length * div))
            for n in ns:
                m.append(n)
    rebuild(first, keep, at)
    # The second bar is as long as its first voice's notes.
    move_notes = [n for n in move if n.tag in ('note', 'forward')]
    first_voice = None
    if move_notes:
        first_voice = (move_notes[0].findtext('staff') or '1', move_notes[0].findtext('voice') or '1')
    length2 = sum((Fraction(int(n.findtext('duration') or 0), div) for n in move if n.find('chord') is None
                   and n.tag in ('note', 'forward')
                   and (n.findtext('staff') or '1', n.findtext('voice') or '1') == first_voice), Fraction(0))
    rebuild(second, move, length2)
    idx = list(part).index(first)
    part.insert(idx + 1, second)
    if counted:
        # a bar of its own: it and every later bar numbered one on, so MuseScore keeps the count without an offset
        later = part.findall('measure')
        k = later.index(second)
        second.set('number', str(int(first.get('number')) + 1))
        for m in later[k + 1:]:
            if m.get('number', '').isdigit():
                m.set('number', str(int(m.get('number')) + 1))
    return second


def repeat_xml(score, spec, start, at, end, end_at):
    for part in score.findall('part'):
        measures = part.findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        div = int(next(a.findtext('divisions') for a in part.iter('attributes') if a.findtext('divisions')))
        first = measures[nums.index(start)] if start is not None else None
        if first is None:
            pass  # a repeat the sheet closes and never opens: back to the start (men's 6, bar 9)
        elif at:
            # Split the bar: what sounds from `at` on goes to a new bar that the repeat opens.
            second = split_bar(part, first, at, div)
            bl = ET.Element('barline', location='left')
            ET.SubElement(bl, 'bar-style').text = 'heavy-light'
            ET.SubElement(bl, 'repeat', direction='forward')
            second.insert(0, bl)
        else:
            bl = ET.Element('barline', location='left')
            ET.SubElement(bl, 'bar-style').text = 'heavy-light'
            ET.SubElement(bl, 'repeat', direction='forward')
            first.insert(0, bl)
        if end is None:
            continue  # a repeat sign the sheet opens and never closes (song 84, bar 16)
        measures = part.findall('measure')
        nums = numbered(measures, spec.get('count_pickup'))
        # a repeat that closes inside a bar closes its first part, the bar split there (`spec.read`; men's 12, bar 35)
        last = [m for m, n in zip(measures, nums) if n == end][0 if end_at else -1]
        bl = right_barline(last)
        for x in bl.findall('bar-style'):
            bl.remove(x)
        bl.insert(0, ET.Element('bar-style'))
        bl[0].text = 'light-heavy'
        ET.SubElement(bl, 'repeat', direction='backward')


def moved(name, octave):
    """A pitch name (`C#5`) moved by whole octaves."""
    return name[:-1] + str(int(name[-1]) + octave) if octave else name


def pitch_xml(el, name, at=None):
    """A note's pitch (`C#5`, `Bb4`) into a MusicXML note, first or at a given place among its children."""
    p = ET.Element('pitch')
    ET.SubElement(p, 'step').text = name[0]
    acc = name[1:-1]
    if acc:
        ET.SubElement(p, 'alter').text = '1' if acc == '#' else '-1'
    ET.SubElement(p, 'octave').text = name[-1]
    el.insert(len(el) if at is None else at, p)


def notes_xml(score, part_index, staff, voice, block, multi_staff, count_pickup=False, octave=0, by_beat=False,
              mate=None):
    """Writes a voice's notes, as entered from the sheet, into its bars, in place of what the voice had there
    (`octave`: octaves added to each, where the file writes the voice away from its sounding pitch; `mate`: the
    staff-mate's note tokens, with `unison-stems`, so a `u:` prints as the mate's pitch on one head with both
    stems)."""
    shared = {}
    for bar, notes in note_tokens(mate or []):
        t = Fraction(0)
        for nd in notes:
            if nd['pitch'] is not None:
                shared[(bar, t)] = (nd['pitch'], duration(nd))
            t += duration(nd)
    part = score.findall('part')[part_index]
    measures = part.findall('measure')
    nums = numbered(measures, count_pickup)
    div = int(next(a.findtext('divisions') for a in part.iter('attributes') if a.findtext('divisions')))
    tied = False
    time = next(a.find('time') for a in part.iter('attributes') if a.find('time') is not None)
    beat = Fraction(4, int(time.findtext('beat-type')))
    bar_time = Fraction(4 * int(time.findtext('beats')), int(time.findtext('beat-type')))
    for bar, notes in note_tokens(block['verses'].get(1, [])):
        # beamed as MuseScore groups them (a sung bar is flagged later, unless the sheet beams it)
        groups = beam_groups(notes, beat, int(time.findtext('beats')), by_beat, bar_time if bar == nums[0] else None)
        m = measures[nums.index(bar)]
        for el in list(m):
            if el.tag == 'note' and (el.findtext('staff') or '1') == staff and (el.findtext('voice') or '1') == voice:
                m.remove(el)
        t = Fraction(0)
        for el in list(m):
            if el.tag == 'backup':
                # a backup to before the bar's start, left where the removed voice came first (song 40, bar 8),
                # goes back only to the start
                back = min(Fraction(int(el.findtext('duration')), div), t)
                if not back:
                    m.remove(el)
                    continue
                el.find('duration').text = str(int(back * div))
                t -= back
            elif el.tag == 'forward' or (el.tag == 'note' and el.find('chord') is None):
                t += Fraction(int(el.findtext('duration') or 0), div)
        if t:
            # back to the bar's start from where the measure's last element leaves off (a backup left by the voice
            # just removed already brought it there: song 28, bar 14)
            bk = ET.SubElement(m, 'backup')
            ET.SubElement(bk, 'duration').text = str(int(t * div))
        at = Fraction(0)
        for nd, beam in zip(notes, groups):
            el = ET.SubElement(m, 'note')
            if nd.get('unison') and shared.get((bar, at), (None, None))[1] == duration(nd):
                # `unison-stems`: the shared note in this voice too, drawn on the mate's head with its own stem, as
                # the sheet prints both stems; it takes no syllable (the words are the mate's)
                nd = dict(nd, pitch=shared[(bar, at)][0], unison=False)
                el.set('unison-shown', 'yes')
            at += duration(nd)
            if nd['pitch'] is None:
                ET.SubElement(el, 'rest')
                if nd.get('unison') or nd.get('hidden'):
                    # sung with the staff's other voice on its note (the part takes that note), or a rest the sheet
                    # leaves out where the other voice sings alone: not printed here
                    el.set('print-object', 'no')
                    if nd.get('unison'):
                        el.set('unison', 'yes')  # a note sung, kept when a bar is cut short (men's 17's pickup)
                    if nd.get('hidden'):
                        el.set('rest-kept', 'yes')  # the voice's part keeps its rest (read by voices.voice_events)
            else:
                pitch_xml(el, moved(nd['pitch'], octave))
            ET.SubElement(el, 'duration').text = str(int(duration(nd) * div))
            if tied and nd['pitch']:
                ET.SubElement(el, 'tie', type='stop')
            if nd['tie']:
                ET.SubElement(el, 'tie', type='start')
            ET.SubElement(el, 'voice').text = voice
            if nd['pitch'] is None and len(notes) == 1 and (duration(nd) == bar_time or nd.get('bar_rest')):
                # a rest through the whole bar: the bar rest, centred, as printed (a 6/8 bar's, not a dotted half)
                el.find('rest').set('measure', 'yes')
            else:
                ET.SubElement(el, 'type').text = TYPES[nd['length']]
                for _ in range(nd['dots']):
                    ET.SubElement(el, 'dot')
                if nd.get('courtesy') and nd['pitch']:
                    # a courtesy accidental, printed (`!`) or in parentheses (`?`), as the sheet prints it
                    acc = nd['pitch'][1:-1]
                    ET.SubElement(el, 'accidental', parentheses='yes' if nd['courtesy'] == '?' else 'no').text = \
                        {'#': 'sharp', 'b': 'flat'}.get(acc, 'natural')
            if nd['triplet']:
                tm = ET.SubElement(el, 'time-modification')
                ET.SubElement(tm, 'actual-notes').text = '3'
                ET.SubElement(tm, 'normal-notes').text = '2'
            if multi_staff:
                ET.SubElement(el, 'staff').text = staff
            if beam:
                ET.SubElement(el, 'beam', number='1').text = beam
            notations = ET.SubElement(el, 'notations')
            if tied and nd['pitch']:
                ET.SubElement(notations, 'tied', type='stop')
            if nd['tie']:
                ET.SubElement(notations, 'tied', type='start')
            if not len(notations):
                el.remove(notations)
            for other in nd.get('more', []):
                # the voice divided: the other notes of its chord, after the first
                ch = copy.deepcopy(el)
                for x in list(ch):
                    if x.tag in ('pitch', 'lyric'):
                        ch.remove(x)
                ch.insert(0, ET.Element('chord'))
                pitch_xml(ch, moved(other, octave), at=1)
                m.append(ch)
            tied = nd['tie']


def beam_groups(notes, beat, beats, by_beat=False, bar_time=None):
    """The beams of a bar's entered notes, as MuseScore groups them (an entered bar beamed like the file's, song 40):
    eighths by the half bar in 4/4, by the beat otherwise (a compound time's dotted beat, sixteenths and all: song
    103), by the beat where a sixteenth is among them, or always (`by_beat`, a sheet beamed by hand, song 34); a rest
    breaks a group. A pickup (the first bar, `bar_time` given) no longer than the half bar is one group, as a sheet beams it (men's 34: an eighth, a
    dotted eighth and a sixteenth). A note marked `/` ends its group (men's 37). A value per note: begin, continue,
    end or None."""
    compound = beat < 1 and beats % 3 == 0
    window = beat * 3 if compound else beat if by_beat else beat * 2 if beats == 4 and beat == 1 else beat
    starts, t = [], Fraction(0)
    for nd in notes:
        starts.append(t)
        t += duration(nd)
    short = [nd['pitch'] is not None and nd['length'] >= 8 for nd in notes]
    pickup = bar_time is not None and not compound and t < bar_time and t <= beat * 2

    def key(i):
        if pickup:
            return 0
        w = window
        if w > beat and not compound and any(s and notes[j]['length'] >= 16 and starts[j] // w == starts[i] // w
                            for j, s in enumerate(short)):
            w = beat
        return w, starts[i] // w
    out = [None] * len(notes)
    i = 0
    while i < len(notes):
        j = i
        while j + 1 < len(notes) and short[i] and short[j + 1] and key(j + 1) == key(i) and not notes[j].get('beam_break'):
            j += 1
        if j > i:
            out[i], out[j] = 'begin', 'end'
            for k in range(i + 1, j):
                out[k] = 'continue'
        i = j + 1
    return out


def measure_length(m, div):
    """A MusicXML measure's length in quarters: its first voice's notes."""
    first = None
    total = Fraction(0)
    for el in m:
        if el.tag == 'backup' and first is not None:
            break
        if el.tag == 'note' and el.find('chord') is None:
            first = first or el.findtext('voice')
            total += Fraction(int(el.findtext('duration') or 0), div)
        elif el.tag == 'forward':
            total += Fraction(int(el.findtext('duration') or 0), div)
    return total


def clef_xml(name):
    """A MusicXML clef: G (treble), G8 (treble with the 8 below) or F (bass)."""
    c = ET.Element('clef')
    ET.SubElement(c, 'sign').text = 'F' if name == 'F' else 'G'
    ET.SubElement(c, 'line').text = '4' if name == 'F' else '2'
    if name == 'G8':
        ET.SubElement(c, 'clef-octave-change').text = '-1'
    return c


def blank_part(part, pid, clefs=None):
    """A part of rests in the bars of `part`, one treble staff, for voices written in from the sheet (a solo staff);
    `clefs` the clef from a bar on, by the bar's number (G or G8, `solo-clef:`)."""
    clefs = clefs or {}
    div = int(next(a.findtext('divisions') for a in part.iter('attributes') if a.findtext('divisions')))
    new = ET.Element('part', id=pid)
    for m in part.findall('measure'):
        length = measure_length(m, div)
        nm = ET.SubElement(new, 'measure', m.attrib)
        for el in m:
            if el.tag == 'attributes':
                at = copy.deepcopy(el)
                for x in at.findall('staves'):
                    at.remove(x)
                old = at.findall('clef')
                for c in old:
                    at.remove(c)
                if old:
                    at.insert(len([x for x in at if x.tag in ('divisions', 'key', 'time')]), clef_xml(clefs.get(1, 'G')))
                nm.append(at)
            elif el.tag in ('print', 'barline'):
                nm.append(copy.deepcopy(el))
        bar = int(m.get('number', '0') or 0)
        if bar in clefs and bar != 1:
            at = nm.find('attributes')
            if at is None:
                at = ET.Element('attributes')
                nm.insert(0, at)
            for c in at.findall('clef'):
                at.remove(c)
            at.insert(len([x for x in at if x.tag in ('divisions', 'key', 'time')]), clef_xml(clefs[bar]))
        rest = ET.SubElement(nm, 'note')
        ET.SubElement(rest, 'rest', measure='yes')
        ET.SubElement(rest, 'duration').text = str(int(length * div))
        ET.SubElement(rest, 'voice').text = '1'
    return new


def voice_score(score, part_index, voice):
    """A score of one voice of a part (a solo staff's voice), as voice 1 of its own part: what MuseScore saves as that
    voice's part."""
    one = copy.deepcopy(score)
    parts = one.findall('part')
    keep = parts[part_index]
    for p in parts:
        if p is not keep:
            one.remove(p)
    for pl in one.iter('part-list'):
        for el in list(pl):
            if el.tag != 'score-part' or el.get('id') != keep.get('id'):
                pl.remove(el)
    div = int(next(a.findtext('divisions') for a in keep.iter('attributes') if a.findtext('divisions')))
    for m in keep.findall('measure'):
        length = measure_length(m, div)
        for el in list(m):
            if el.tag in ('backup', 'forward') or (el.tag == 'note' and (el.findtext('voice') or '1') != voice):
                m.remove(el)
        for el in m.findall('note'):
            el.find('voice').text = '1'
        if m.find('note') is None:
            rest = ET.SubElement(m, 'note')
            ET.SubElement(rest, 'rest', measure='yes')
            ET.SubElement(rest, 'duration').text = str(int(length * div))
            ET.SubElement(rest, 'voice').text = '1'
    return one


def lyrics_xml(score, part_index, staff, voice, block, count_pickup=False, clear=True):
    """A block's words under a voice, in place of any it had (cleared once, before the voice's first block)."""
    part = score.findall('part')[part_index]
    slots = {}
    for m, n in zip(part.findall('measure'), numbered(part.findall('measure'), count_pickup)):
        notes = []
        for el in m.findall('note'):
            if (el.findtext('staff') or '1') != staff or (el.findtext('voice') or '1') != voice:
                continue
            if el.find('chord') is not None or el.find('grace') is not None or el.find('rest') is not None:
                continue
            if el.get('unison-shown'):
                continue
            if el.find("tie[@type='stop']") is not None and el.find("tie[@type='start']") is None:
                notes.append(Tied(el))
                continue
            notes.append(el)
        slots.setdefault(n, []).extend(notes)
    for notes in slots.values() if clear else ():
        for el in notes:
            el = el.el if isinstance(el, Tied) else el
            for l in el.findall('lyric'):
                el.remove(l)
    for verse, tokens in sorted(block['verses'].items()):
        for note, text, kind, _ in place(slots, tokens):
            text = text.rstrip('|')
            ly = ET.Element('lyric', number=str(verse))
            ET.SubElement(ly, 'syllabic').text = kind
            t = ET.SubElement(ly, 'text')
            t.text = text
            if block['italic']:
                t.set('font-style', 'italic')
            note.append(ly)
