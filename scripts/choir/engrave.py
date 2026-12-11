"""The made score in MuseScore's own file (.mscx), corrected to its printed sheet: the words under each voice, the
title and names, the line and page breaks, the marks, ties and hidden staves. The slurs are in slurs.py."""

import copy
import xml.etree.ElementTree as ET
from fractions import Fraction

from common import DURATIONS, ORDER, find_voice, hide, main_name, read_mscz, staves, voice_of
from words import Tied, place

DYNAMICS = ('ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'sf', 'sfz')


PLACEHOLDERS = {'text', 'muzica', 'muzică', 'versuri', 'composer', 'lyricist', 'subtitle', 'compozitor', 'untertitel',
                'komponist / arrangeur', 'komponist', 'texter'}
VOICE_LABELS = {'sopran', 'soprano', 'alt', 'alto', 'tenor', 'bas', 'bass', 'bariton', 'baritone'}


def bar_numbers(measures, count_pickup=False):
    """Each measure's number as printed: a measure marked irregular (a pickup) is not counted, unless the sheet counts
    its pickup as bar 1."""
    out, n = [], 0
    for k, m in enumerate(measures):
        if (count_pickup and k == 0) or m.findtext('irregular') != '1':
            n += 1
        n += int(m.findtext('noOffset') or 0)
        out.append(n)
    return out


def sung_chords(measure, voice, with_ties=False):
    """The chords a voice sings in a measure, in order: no grace note, and no note that only continues a tie
    (with_ties: those come wrapped in Tied)."""
    vs = measure.findall('voice')
    if voice >= len(vs):
        return []
    out = []
    for c in vs[voice].findall('Chord'):
        if any(c.find(t) is not None for t in ('acciaccatura', 'appoggiatura', 'grace4', 'grace16', 'grace32',
                                               'grace8after', 'grace16after', 'grace32after')):
            continue
        notes = c.findall('Note')
        if notes and all(n.find("Spanner[@type='Tie']/prev") is not None for n in notes):
            if with_ties:
                out.append(Tied(c))
            continue
        out.append(c)
    return out


def chord_lengths(measure, voice):
    """Every chord of a voice in a measure with its length as a fraction of a whole note (tuplets included), and
    each gap the voice leaves (a `location`, song 40's altos after the sopranos' rest) with its length."""
    vs = measure.findall('voice')
    if not 0 <= voice < len(vs):
        return []
    out, ratio = [], Fraction(1)
    for el in vs[voice]:
        if el.tag == 'Tuplet':
            ratio = Fraction(int(el.findtext('normalNotes') or 2), int(el.findtext('actualNotes') or 3))
        elif el.tag == 'endTuplet':
            ratio = Fraction(1)
        elif el.tag == 'location' and el.findtext('fractions'):
            out.append((el, Fraction(el.findtext('fractions'))))
        elif el.tag in ('Chord', 'Rest'):
            base = DURATIONS.get(el.findtext('durationType'), Fraction(0))
            dots = int(el.findtext('dots') or 0)
            out.append((el, base * (2 - Fraction(1, 2 ** dots)) * ratio))
    return out


def lyrics_mscx(staff, voice, block, nums, clear=True, held_chords=None, lined=()):
    """Writes a block's words under a voice of a staff of the main score, in place of any it had. The bar numbers
    are the top staff's: only it marks a pickup bar. The chords a syllable is held onto are added to `held_chords`,
    for slurring each melisma as written."""
    measures = staff.findall('Measure')
    slots = {}
    for m, n in zip(measures, nums):
        slots.setdefault(n, []).extend(sung_chords(m, voice, with_ties=True))
    # A voice's words are cleared once, before its first block (a voice may have several: words above and below).
    for chords in slots.values() if clear else ():
        for c in chords:
            c = c.el if isinstance(c, Tied) else c
            for l in c.findall('Lyrics'):
                c.remove(l)
    # Each chord in order with its length, to draw a held syllable's line to the end of its last note.
    sequence = [x for m in measures for x in chord_lengths(m, voice)]
    for verse, tokens in sorted(block['verses'].items()):
        slots_all = {id(c) for chords in slots.values() for c in chords if not isinstance(c, Tied)}
        for chord, text, kind, holds in place(slots, tokens, held_chords):
            ly = ET.Element('Lyrics')
            no_line = text.endswith('|')
            text = text.rstrip('|')
            bar_of = next((n for n, chords in slots.items() for c in chords if c is chord), None)
            if not no_line and (kind in ('end', 'single') or (kind in ('begin', 'middle') and bar_of in lined)):
                # The line runs over the notes the syllable is held on: its holds, and any note tied on. Inside a
                # word it does so only in bars the sheet leaves unslurred, where the line alone shows the hold (and
                # tells a part the notes are the voice's own: song 34), unless the sheet prints its hyphen alone
                # there (`|`, men's 8, bar 25: "Pri - ier").
                k = next(i for i, (c, _) in enumerate(sequence) if c is chord)
                own = sequence[k][1]
                held = Fraction(0)
                last = Fraction(0)
                left = holds
                for c, length in sequence[k + 1:]:
                    if c.tag == 'Rest':
                        break
                    if id(c) in slots_all:
                        if not left:
                            break
                        left -= 1
                    held += length
                    last = length
                if held:
                    # MuseScore draws the line from the syllable's note to the start of the last note it holds.
                    held += own - last
                    ET.SubElement(ly, 'ticks_f').text = f'{held.numerator}/{held.denominator}'
            if verse > 1:
                ET.SubElement(ly, 'no').text = str(verse - 1)
            if block['above']:
                ET.SubElement(ly, 'placement').text = 'above'
            if kind != 'single':
                ET.SubElement(ly, 'syllabic').text = kind
            t = ET.SubElement(ly, 'text')
            if block['italic']:
                i = ET.SubElement(t, 'i')
                i.text = text
            else:
                t.text = text
            at = next((k for k, el in enumerate(chord) if el.tag == 'Note'), len(chord))
            chord.insert(at, ly)


def mark_split(score, spec):
    """The second half of a bar split for a repeat or a line's end is not counted, as the sheet numbers it (MuseScore
    reads it from MusicXML as a bar of its own)."""
    staffs = staves(score)
    shift = 0
    for bar, at in sorted(spec.get('splits', [])):
        if bar in spec.get('counted_splits', ()):
            # its second part a bar of its own, as the sheet numbers it (MuseScore reads a short bar as irregular)
            k = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup')).index(bar + shift)
            for st in staffs:
                tail = st.findall('Measure')[k + 1]
                for el in tail.findall('irregular'):
                    tail.remove(el)
            shift += 1
            continue
        bar += shift
        top = staffs[0].findall('Measure')
        k = bar_numbers(top, spec.get('count_pickup')).index(bar)
        for st in staffs:
            m = st.findall('Measure')[k + 1]
            if bar - shift in spec.get('numbered_splits', ()):
                # the line that starts here carries the bar's number (men's 10): counted, one less, so MuseScore
                # prints the bar's own number at the line's start and the next bar keeps its number
                for el in m.findall('irregular'):
                    m.remove(el)
                el = ET.Element('noOffset')
                el.text = '-1'
                m.insert(0, el)
            elif m.find('irregular') is None:
                el = ET.Element('irregular')
                el.text = '1'
                m.insert(0, el)
    if not spec.get('repeat') or not spec['repeat'][1]:
        return
    for st in staffs:
        for m in st.findall('Measure')[1:]:
            if m.get('len') and m.find('startRepeat') is not None:
                if m.find('irregular') is None:
                    m.insert(0, ET.Element('irregular'))
                    m.find('irregular').text = '1'
    # The lower staves follow the top staff's split bar.
    top = staffs[0].findall('Measure')
    for st in staffs[1:]:
        for a, b in zip(top, st.findall('Measure')):
            if a.find('irregular') is not None and b.find('irregular') is None:
                el = ET.Element('irregular')
                el.text = '1'
                b.insert(0, el)


def layout_mscx(score, spec):
    """The title and names, line and page breaks, beams, texts and the hidden tempo, in the main score."""
    if spec['title']:
        for vb in score.iter('VBox'):
            for t in vb.findall('Text'):
                if t.findtext('style') == 'title':
                    tx = t.find('text')
                    for c in list(tx):
                        tx.remove(c)
                    # The song's number in bold before its name, as the sheets print it.
                    num, _, name = spec['title'].partition(' ')
                    if num.isdigit():
                        tx.text = None
                        b = ET.SubElement(tx, 'b')
                        b.text = num
                        b.tail = ' ' + name
                        if spec.get('title_name_bold'):
                            # the number upright, the name bold, as the sheet prints it (song 56)
                            tx.text = num + ' '
                            b.text, b.tail = name, None
                    else:
                        tx.text = spec['title']
            # a text holding only the song's number (song 32's file printed it apart, in a credit's place) goes: the
            # title carries it
            name = spec['title'].partition(' ')[2] if spec['title'].partition(' ')[0].isdigit() else spec['title']
            for t in vb.findall('Text'):
                words = ''.join(t.find('text').itertext()).strip()
                if t.findtext('style') != 'title' and (words.isdigit() or (
                        t.findtext('style') == 'subtitle'
                        and (words.lower() == name.lower() or words.lower() in VOICE_LABELS))):
                    # a number printed apart (song 32), or a subtitle repeating the title (song 44): the title
                    # carries both; a subtitle naming one voice is a one-voice file's label (song 62's "Sopran")
                    vb.remove(t)
            break
    if spec.get('title_number_apart') and spec['title'].partition(' ')[0].isdigit():
        # the number printed apart, left of the centred name in a face of its own (song 85: "85" in bold sans,
        # the name in serif): the title the name alone, the number a title text moved left
        num, _, name = spec['title'].partition(' ')
        vb = next(score.iter('VBox'))
        title = next(t for t in vb.findall('Text') if t.findtext('style') == 'title')
        tx = title.find('text')
        for c in list(tx):
            tx.remove(c)
        tx.text = name
        x, face, size = spec['title_number_apart']
        nt = ET.Element('Text')
        ET.SubElement(nt, 'style').text = 'title'
        ET.SubElement(nt, 'offset', x=str(x), y='0')
        # grey, as the sheet prints it
        ET.SubElement(nt, 'color', r='90', g='90', b='90', a='255')
        ntx = ET.SubElement(nt, 'text')
        ET.SubElement(ntx, 'font', face=face)
        ET.SubElement(ntx, 'font', size=size)
        ET.SubElement(ntx, 'b').text = num
        vb.insert(list(vb).index(title) + 1, nt)
    for vb in score.iter('VBox'):
        for t in vb.findall('Text'):
            # a credit MuseScore's new-score wizard leaves unfilled (song 74's "Text" and "Muzica"): the sheet
            # prints none
            if ''.join(t.find('text').itertext()).strip().lower() in PLACEHOLDERS and t.findtext('style') != 'title':
                vb.remove(t)
    for role in ('composer', 'lyricist', 'subtitle'):
        if not spec.get(role):
            continue
        if role == 'subtitle' and spec[role] == '-':
            # the file's subtitle, which the sheet does not print (men's 4's "COR BĂRBĂTESC")
            for vb in score.iter('VBox'):
                for t in vb.findall('Text'):
                    if t.findtext('style') == 'subtitle':
                        vb.remove(t)
            continue
        vb = next(score.iter('VBox'))
        styles = {'composer': ('composer',), 'lyricist': ('lyricist', 'poet'), 'subtitle': ('subtitle',)}[role]
        texts = [t for t in vb.findall('Text') if t.findtext('style') in styles]
        if texts:
            t = texts[0]
            tx = t.find('text')
            for c in list(tx):
                tx.remove(c)
            # where the house style puts it, on the line under the title (a file's own alignment, "left,top", put
            # the words' author beside the title: songs 9 and 10)
            for a in t.findall('align'):
                t.remove(a)
        else:
            t = ET.SubElement(vb, 'Text')
            # MuseScore 4 names the words' author's style "poet" (a "lyricist" text is dropped on reading: song 11)
            ET.SubElement(t, 'style').text = {'composer': 'composer', 'lyricist': 'poet', 'subtitle': 'subtitle'}[role]
            tx = ET.SubElement(t, 'text')
        tx.text = spec[role]
        if role == 'subtitle' and '\n' in spec[role]:
            # a subtitle of several lines needs the frame's room, or the credits under it run into it (song 45)
            h = vb.find('height')
            if h is None:
                h = ET.SubElement(vb, 'height')
            h.text = str(10 + 5 * spec[role].count('\n'))
    if spec.get('title_height'):
        # the title frame's height in spaces, the credits as close under the title as the sheet prints them (song 56)
        vb = next(score.iter('VBox'))
        h = vb.find('height')
        if h is None:
            h = ET.SubElement(vb, 'height')
        h.text = str(spec['title_height'])
    staffs = staves(score)
    for ly in score.iter('Lyrics'):
        # The house places the words: a file's hand-moved syllable (song 32's verse numbers, dragged under the
        # others) stands on its verse's line.
        for off in ly.findall('offset'):
            ly.remove(off)
    for no, label in spec.get('verse_labels', {}).items():
        verse_label(score, no, label, spec.get('spatium') or 1.5)
    clamp_lines(staffs)
    first = staffs[0]
    measures = first.findall('Measure')
    nums = bar_numbers(measures, spec.get('count_pickup'))
    for kind, bars in (('double', spec.get('doubles', [])), ('end', spec.get('finals', []))):
        for bar, first in bars:
            # a double bar before a repeat's start, which the MusicXML import drops (song 11's bars 18, 45, 65);
            # a final bar before a Coda (men's 14); after a split bar's first part (men's 18)
            k = (min if first else max)(i for i, n in enumerate(nums) if n == bar)
            for st in staffs:
                m = st.findall('Measure')[k]
                if m.find('voice/BarLine') is None:
                    bl = ET.SubElement(m.find('voice'), 'BarLine')
                    ET.SubElement(bl, 'subtype').text = kind
    for m, n in zip(measures, nums):
        if n in spec.get('unnumbered', ()):
            mode = ET.Element('measureNumberMode')
            mode.text = '2'  # hidden
            m.insert(0, mode)
    if spec.get('count_pickup'):
        # The pickup counts as bar 1; a split bar later on stays uncounted.
        for st in staffs:
            first_m = st.find('Measure')
            for el in first_m.findall('irregular'):
                first_m.remove(el)
    if spec['systems']:
        # The sheet's lines and pages in place of the file's.
        for m in measures:
            for b in m.findall('LayoutBreak'):
                m.remove(b)
        starts, split_pages = {}, set()
        for pi, page in enumerate(spec['systems']):
            for si, bar in enumerate(page):
                if bar not in spec.get('split_starts', ()):
                    starts[bar] = 'page' if si == 0 and pi > 0 else 'line'
                elif si == 0 and pi > 0:
                    split_pages.add(bar)  # a page that starts inside a split bar (men's 33: `| 20+3/4`)
        for k, (m, n) in enumerate(zip(measures, nums)):
            nxt = nums[k + 1] if k + 1 < len(nums) else None
            if nxt == n and n in spec.get('split_starts', ()):
                # a line that starts inside a bar the sheet breaks (`systems: … 15+5/8`)
                br = ET.Element('LayoutBreak')
                ET.SubElement(br, 'subtype').text = 'page' if n in split_pages else 'line'
                m.insert(0, br)
            elif nxt in starts and nxt != n:
                br = ET.Element('LayoutBreak')
                ET.SubElement(br, 'subtype').text = starts[nxt]
                m.insert(0, br)
    by_bar = {}
    for m, n in zip(measures, nums):
        by_bar.setdefault(n, m)  # a split bar's texts stand on its first part (song 41: Fine at bar 41's repeat)
    if spec['segno']:
        for m in measures:
            for mk in m.findall('Marker'):
                if mk.findtext('markerType') == 'segno':
                    m.remove(mk)
                    by_bar[spec['segno']].insert(0, mk)
    solo_bars = {}
    if spec.get('solo'):
        # the solo staff is the score's last until it is moved above the choir (compose.solo_on_top)
        for m, n in zip(staffs[-1].findall('Measure'), nums):
            solo_bars.setdefault(n, m)
    lower_bars = {}
    for m, n in zip(staffs[1].findall('Measure') if len(staffs) > 1 else [], nums):
        lower_bars.setdefault(n, m)
    for t in spec['texts']:
        # `lower`: over the choir's second staff, where it sings alone (song 56's men's Solo, the women's staff hidden);
        # `lower-below`: under it (song 102's "Bărbații la Unis.")
        # `bottom`: over the lower staff's lower voice, which a `split-lower` moves to a staff of its own (song 19's
        # "Bas")
        where = {'solo': solo_bars, 'lower': lower_bars, 'lower-below': lower_bars,
                 'bottom': lower_bars}.get(t['place'], by_bar)
        m, at = where[t['bar']], t['at']
        if where is by_bar:
            # a point past a split bar's first part stands on its second (men's 10: "Refren:" at 17+3/8, where the
            # line starts)
            parts = [x for x, n in zip(measures, nums) if n == t['bar']]
            while len(parts) > 1 and parts[0].get('len') and at >= Fraction(parts[0].get('len')):
                at -= Fraction(parts.pop(0).get('len'))
            m = parts[0]
        v = m.find('voice')
        st = ET.Element('StaffText')
        ET.SubElement(st, 'placement').text = {'solo': 'above', 'lower': 'above', 'lower-below': 'below',
                                               'middle': 'above', 'bottom': 'above'}.get(t['place'], t['place'])
        if t['place'] == 'middle':
            st.set('split-keep', '1')  # stays over the upper staff's lower voice when it is split (compose.split_staff)
        if t['place'] == 'bottom':
            st.set('split-move', '1')  # goes with the lower staff's lower voice when it is split (compose.split_staff)
        tx = ET.SubElement(st, 'text')
        inner = tx
        for flag, tag in ((t['bold'], 'b'), (t['italic'], 'i')):
            if flag:
                inner = ET.SubElement(inner, tag)
        inner.text = t['text'].replace('%', '\U0001D10B')
        target = chord_at(m, at)
        at = list(v).index(target) if target is not None else len(v)
        v.insert(at, st)
    parent_of = {c: p for staff in staffs for p in staff.iter() for c in p}
    for st in [el for el in parent_of if el.tag in ('StaffText', 'Expression', 'RehearsalMark')]:
        # a file's text the sheet does not print goes (men's 33's "REFREN" box); one printed above the staves,
        # upright, that its style sets below in italics (men's 33's "Allegretto", an Expression) becomes a staff
        # text of its words
        words = ''.join(st.find('text').itertext()).strip()
        if words in spec.get('texts_dropped', ()):
            parent_of[st].remove(st)
        elif words in spec.get('texts_above', ()):
            st.tag = 'StaffText'
            for el in list(st):
                if el.tag != 'eid':
                    st.remove(el)
            ET.SubElement(st, 'placement').text = 'above'
            ET.SubElement(st, 'text').text = words
    instrument_texts(staffs)
    doubled_system_texts(staffs)
    repeat_marks(staffs)
    marker_signs(staffs)
    if not spec.get('beams'):
        for i, st in enumerate(staffs):
            unbeam([st], sung_bars(staffs, spec, i), beamed_from(staffs, spec, i), triplets_flagged(staffs, spec),
                   spec.get('beamed_sixteenths', False))
    if spec.get('brace') or spec.get('bracket'):
        # one brace (`brace`) or one bracket (`bracket`: where the file's own brace is not printed) over the staves
        defs = [st for part in score.findall('Part') for st in part.findall('Staff')]
        for d in defs:
            for b in d.findall('bracket'):
                d.remove(b)
        ET.SubElement(defs[0], 'bracket', type='1' if spec.get('brace') else '0', span=str(len(defs)), col='0',
                      visible='1')
    if spec.get('hide_chords'):
        for st in staffs:
            for parent in st.iter():
                for h in parent.findall('Harmony'):
                    parent.remove(h)
    if spec['hide_names']:
        for part in score.findall('Part'):
            for ins in part.findall('Instrument'):
                for tag in ('longName', 'shortName'):
                    for el in ins.findall(tag):
                        ins.remove(el)
    if spec.get('names'):
        # the staves named as printed (S over A), in the choir's staff order; a file that holds both staves in one
        # (piano-like) part is split into a part per staff first, since MuseScore names a part, not a staff
        split_parts(score)
        for part, name in zip(score.findall('Part'), spec['names']):
            for ins in part.findall('Instrument'):
                for tag in ('longName', 'shortName'):
                    for el in ins.findall(tag):
                        ins.remove(el)
                # `long = short`: the name over the first line, and the short one the later lines print (men's 25)
                long, _, short = name.partition('=')
                ET.SubElement(ins, 'longName').text = long.strip()
                if short.strip():
                    ET.SubElement(ins, 'shortName').text = short.strip()
    if spec['hide_tempo']:
        for t in score.iter('Tempo'):
            hide(t)


def split_parts(score):
    """Each staff its own part: a part holding several staves (a file written as a piano part) gives each staff after
    its first a new part with a copy of its instrument, the staff's own clef its first."""
    for part in score.findall('Part'):
        defs = part.findall('Staff')
        at = list(score).index(part) + 1
        for k, st in enumerate(defs[1:], start=2):
            part.remove(st)
            new = ET.Element('Part', id='0')
            new.append(st)
            for el in part:
                if el.tag != 'Staff':
                    new.append(copy.deepcopy(el))
            for ins in new.findall('Instrument'):
                clefs = ins.findall('clef')
                own = next((c for c in clefs if c.get('staff') == str(k)), None)
                for c in clefs:
                    ins.remove(c)
                if own is not None:
                    ET.SubElement(ins, 'clef').text = own.text
            score.insert(at, new)
            at += 1
        for ins in part.findall('Instrument'):
            for c in ins.findall('clef'):
                if c.get('staff') not in (None, '1'):
                    ins.remove(c)
    for k, part in enumerate(score.findall('Part'), start=1):
        part.set('id', str(k))


def clamp_lines(staffs):
    """A held syllable's line ends at the voice's last note before its next sung note: a file's line drawn longer
    (song 32's verses 2 and 3, eight whole notes long) ran on through every later bar of a part."""
    from slurs import staff_events
    for st in staffs:
        for v in range(4):
            chords = [(el, t) for el, t, k in staff_events(st, v) if el.tag == 'Chord']
            for i, (el, t) in enumerate(chords):
                for ly in el.findall('Lyrics'):
                    f = ly.find('ticks_f')
                    if f is None:
                        continue
                    # the verse's own next syllable: another verse's syllable on a held note does not end the line
                    # (song 40, bar 17: verse 2's "Tău" held where verse 1 sings "le."); after a verse's last
                    # syllable, the next one sung
                    no = ly.findtext('no') or '0'
                    nxt = next((u for e, u in chords[i + 1:]
                                if any((x.findtext('no') or '0') == no for x in e.findall('Lyrics'))),
                               next((u for e, u in chords[i + 1:] if e.find('Lyrics') is not None), None))
                    last = max((u for e, u in chords[i + 1:] if nxt is None or u < nxt), default=None)
                    if last is None:
                        ly.remove(f)
                    elif t + Fraction(f.text) > last:
                        f.text = str(last - t)


JUMPS = {'dc al fine': ('start', 'fine', ''), 'ds al fine': ('segno', 'fine', ''),
         'dc al coda': ('start', 'coda', 'codab'), 'ds al coda': ('segno', 'coda', 'codab'),
         'dc': ('start', 'end', ''), 'ds': ('segno', 'end', ''),
         'dal \U0001d10b': ('segno', 'end', '')}  # "Dal %" (song 103)


def instrument_texts(staffs):
    """A file's instrument change used as a word over the music (men's 19's "Final", song 67's "PIAN", which changed
    the staff to an instrument of its own and printed in no part): a staff text in its place, the staff keeping its
    piano."""
    for st in staffs:
        for v in st.iter('voice'):
            for el in v.findall('InstrumentChange'):
                k = list(v).index(el)
                v.remove(el)
                words = el.find('text')
                if words is None or not ''.join(words.itertext()).strip():
                    continue
                # its words as the file sets them (song 67's three-line "PIAN / SCHIMBARE / DE GAMĂ"), in the
                # instrument change's own style, where the file placed them
                text = ET.Element('StaffText')
                ET.SubElement(text, 'style').text = 'instrument_change'
                for tag in ('placement', 'offset'):
                    if el.find(tag) is not None:
                        text.append(el.find(tag))
                text.append(words)
                v.insert(k, text)


def doubled_system_texts(staffs):
    """A word a MuseScore 2 file prints over the top staff and again under the bottom one as two system texts at one
    moment, the second placed below (men's 20's "rit.", bar 39): the second the bottom staff's own, under it, so the
    lower voices' parts print it."""
    def text(el):
        return ''.join(el.find('text').itertext()).strip() if el.find('text') is not None else ''
    for m, low in zip(staffs[0].findall('Measure'), staffs[-1].findall('Measure')):
        for vi, v in enumerate(m.findall('voice')):
            lengths = {id(el): n for el, n in chord_lengths(m, vi)}
            t, seen = Fraction(0), {}
            for el in list(v):
                if el.tag == 'SystemText' and text(el):
                    key = (t, text(el))
                    if key not in seen:
                        seen[key] = el
                        continue
                    first = seen[key]
                    below = el if el.findtext('placement') == 'below' else first
                    if below.findtext('placement') != 'below':
                        continue
                    v.remove(below)
                    below.tag = 'StaffText'
                    for x in below.findall('offset') + below.findall('eid'):
                        below.remove(x)
                    lv = low.find('voice')
                    at = chord_at(low, t)
                    lv.insert(list(lv).index(at) if at is not None else len(lv), below)
                elif id(el) in lengths:
                    t += lengths[id(el)]


def repeat_marks(staffs):
    """Fine, a segno and D.C. or D.S. al Fine or al Coda, which a file's MusicXML brings as plain words over a beat
    (song 40) or a `text:` line writes (song 41), made the marks MuseScore plays, set where the sheets print them."""
    for k, m in enumerate(staffs[0].findall('Measure')):
        for st in staffs:
            sm = st.findall('Measure')[k]
            for v in sm.findall('voice'):
                for el in v.findall('StaffText'):
                    words = ''.join(el.find('text').itertext()).strip()
                    key = ' '.join(words.lower().replace('.', ' ').replace('d c', 'dc').replace('d s', 'ds').split())
                    if key == '\U0001d10b':
                        # a segno written as text (`text: 14 above %`), the mark the D.S. returns to
                        mark = ET.Element('Marker')
                        ET.SubElement(mark, 'style').text = 'repeat_left'
                        ET.SubElement(ET.SubElement(mark, 'text'), 'sym').text = 'segno'
                        ET.SubElement(mark, 'label').text = 'segno'
                        ET.SubElement(mark, 'markerType').text = 'segno'
                    elif words.startswith('\U0001d10c'):
                        # the Coda's sign written as text (`text: 24 above 𝄌 Coda`): the sign from the music font,
                        # its words after it, a text as MuseScore makes of a MusicXML coda (men's 14)
                        # (the sign may stand in a formatting node's text or after one, as its tail: men's 36)
                        sym = ET.Element('sym')
                        sym.text = 'coda'
                        for parent in el.find('text').iter():
                            if (parent.text or '').lstrip().startswith('\U0001d10c'):
                                sym.tail = parent.text.lstrip()[1:]
                                parent.text = None
                                parent.insert(0, sym)
                                break
                            child = next((c for c in parent if (c.tail or '').lstrip().startswith('\U0001d10c')), None)
                            if child is not None:
                                sym.tail = child.tail.lstrip()[1:]
                                child.tail = None
                                parent.insert(list(parent).index(child) + 1, sym)
                                break
                        continue
                    elif key == 'fine':
                        mark = ET.Element('Marker')
                        ET.SubElement(mark, 'style').text = 'Repeat Text Right'
                        ET.SubElement(mark, 'text').text = words
                        ET.SubElement(mark, 'label').text = 'fine'
                    elif key in JUMPS:
                        mark = ET.Element('Jump')
                        ET.SubElement(mark, 'style').text = 'Repeat Text Right'
                        ET.SubElement(mark, 'text').text = words
                        for tag, value in zip(('jumpTo', 'playUntil', 'continueAt'), JUMPS[key]):
                            ET.SubElement(mark, tag).text = value
                    else:
                        continue
                    v.remove(el)
                    if st is staffs[0]:
                        at = next((i for i, x in enumerate(m) if x.tag == 'voice'), len(m))
                        m.insert(at, mark)


SMUFL_SIGNS = {'\ue047': 'segno', '\ue048': 'coda'}


def marker_signs(staffs):
    """A file's segno or Coda mark whose sign is a music font's character typed into its words in a text font (men's
    24's "\ue048Coda" in Franklin Gothic, printed as a stray letter): the sign from the music font, the words after it
    in the house's font."""
    for st in staffs:
        for m in st.findall('Measure'):
            for mk in m.findall('Marker'):
                el = mk.find('text')
                words = ''.join(el.itertext()) if el is not None else ''
                sign = next((s for c, s in SMUFL_SIGNS.items() if c in words), None)
                if sign is None:
                    continue
                for c in SMUFL_SIGNS:
                    words = words.replace(c, '')
                for child in list(el):
                    el.remove(child)
                el.text = None
                sym = ET.SubElement(el, 'sym')
                sym.text = sign
                sym.tail = words.strip()
                fam = mk.find('family')
                if fam is not None:
                    mk.remove(fam)


def dash(score, spec):
    """Ties and slurs the sheet draws dashed (one verse holds where another sings on), in every staff of those bars:
    after the sheet's own slurs are drawn (song 48's `slur:` in bar 1)."""
    staffs = staves(score)
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    for bar, only in spec.get('dashed', []):
        kinds = ('Slur',) if only == 'slur' else ('Tie', 'Slur')
        for st in staffs:
            for m, n in zip(st.findall('Measure'), nums):
                if n == bar:
                    for el in m.iter():
                        if el.tag in kinds:
                            lt = el.find('lineType')
                            if lt is None:
                                lt = ET.SubElement(el, 'lineType')
                            lt.text = '2'


def sung_bars(staffs, spec=None, staff=None):
    """The bars some staff sings in (a bar sung by one voice is sung by all), and the bars the sheet prints as sung
    though it gives them no words (`flagged:`, a choir humming); less the bars it beams (`beamed:`, a melisma's
    eighths beamed as printed), and those it beams on this staff alone (`beamed: 23 upper`)."""
    sung = {k for st in staffs for k, m in enumerate(st.findall('Measure')) if m.find('.//Lyrics') is not None}
    if spec and spec.get('flagged'):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung |= {k for k, n in enumerate(nums) if n in spec['flagged']}
    if spec and spec.get('beamed'):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung -= {k for k, n in enumerate(nums) if n in spec['beamed']}
    if spec and staff is not None and spec.get('beamed_on', {}).get(staff):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung -= {k for k, n in enumerate(nums) if n in spec['beamed_on'][staff]}
    return sung


def triplets_flagged(staffs, spec):
    """The bars whose triplets the sheet flags (`flagged-triplets:`, song 10), by measure index."""
    bars = (spec or {}).get('flagged_triplets')
    if not bars:
        return set()
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    return {k for k, n in enumerate(nums) if n in bars}


def beamed_from(staffs, spec, staff):
    """The bars this staff beams from a point on (`beamed: 7+3/4 lower`), by measure index: that point."""
    at = (spec or {}).get('beamed_from', {}).get(staff, {})
    if not at:
        return {}
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    return {k: at[n] for k, n in enumerate(nums) if n in at}


def unbeam(staffs, sung=None, keep_from=None, flag_triplets=(), sixteenths=False):
    """Each eighth and sixteenth on its own flag, as the choir's sheets print a sung line (a triplet keeps its beam,
    but in the bars `flag_triplets` names, by measure index): in every sung bar (only a bar no one sings in, an
    instrumental one, keeps its beams), before the point a bar is beamed from (`keep_from`, by measure index)."""
    sung = sung_bars(staffs) if sung is None else sung
    keep_from = keep_from or {}
    for st in staffs:
        worded = [(k, m) for k, m in enumerate(st.findall('Measure')) if k in sung]
        for k, v in ((k, v) for k, m in worded for v in m.findall('voice')):
            in_tuplet = False
            at = Fraction(0)
            # `beamed-sixteenths`: a beat holding a sixteenth keeps its beam, as the sheet beams it (song 56)
            beats = {}
            if sixteenths:
                pos = Fraction(0)
                for el in v:
                    if el.tag == 'location':
                        pos += Fraction(el.findtext('fractions') or '0')
                    elif el.tag in ('Chord', 'Rest') and el.findtext('durationType') in DURATIONS:
                        if el.tag == 'Chord' and el.findtext('durationType') == '16th':
                            beats.setdefault(int(pos * 4), pos)
                        pos += DURATIONS[el.findtext('durationType')] * (2 - Fraction(1, 2 ** int(el.findtext('dots') or 0)))
            for el in v:
                if el.tag == 'location':
                    at += Fraction(el.findtext('fractions') or '0')
                elif el.tag in ('Chord', 'Rest') and el.findtext('durationType') in DURATIONS:
                    start = at
                    at += DURATIONS[el.findtext('durationType')] * (2 - Fraction(1, 2 ** int(el.findtext('dots') or 0)))
                    if k in keep_from and start >= keep_from[k]:
                        continue
                    # a dotted eighth and its sixteenth, the sixteenths, and an eighth after them beamed; an eighth
                    # before them keeps its flag, as the sheet prints bars 13 and 17 (song 56)
                    if int(start * 4) in beats and (el.findtext('durationType') == '16th' or el.findtext('dots')
                                                    or start > beats[int(start * 4)]):
                        # the file's own flag on it goes too: MuseScore beams the beat
                        bm = el.find('BeamMode')
                        if bm is not None and bm.text == 'no':
                            el.remove(bm)
                        continue
                if el.tag == 'Tuplet':
                    in_tuplet = True
                elif el.tag == 'endTuplet':
                    in_tuplet = False
                elif el.tag in ('Chord', 'Rest') and (not in_tuplet or k in flag_triplets):
                    bm = el.find('BeamMode')
                    if bm is None:
                        bm = ET.Element('BeamMode')
                        el.insert(next((j for j, c in enumerate(el) if c.tag == 'durationType'), 0), bm)
                    bm.text = 'no'


def italicize(staff, voice):
    """A voice's words, as the file has them, set in italics."""
    for m in staff.findall('Measure'):
        vs = m.findall('voice')
        if voice >= len(vs):
            continue
        for ly in vs[voice].iter('Lyrics'):
            tx = ly.find('text')
            if tx is None or tx.find('i') is not None:
                continue
            words = ''.join(tx.itertext())
            for c in list(tx):
                tx.remove(c)
            tx.text = None
            i = ET.SubElement(tx, 'i')
            i.text = words


def verse_label(score, no, label, spatium):
    """A verse's label in bold italics before its first syllable (Cantarea cantarilor's "S+A", "T+B"), the syllable
    kept under its note: the text is moved left by half the label's width, as MuseScore centres the whole text."""
    for ly in staves(score)[0].iter('Lyrics'):
        if int(ly.findtext('no') or 0) == no - 1:
            tx = ly.find('text')
            syllable = ''.join(tx.itertext())
            tx.clear()
            tx.tag = 'text'
            b = ET.SubElement(tx, 'b')
            i = ET.SubElement(b, 'i')
            i.text = label
            b.tail = '\u00a0' + syllable
            # Arial 11 pt bold: about 0.62 em a letter and 0.28 em a space, an em being 11/72 in over a 1.5 mm spatium
            em = 11 / 72 * 25.4 / spatium
            # y stays the style's lyricsPosBelow (3 sp), which an offset replaces
            ET.SubElement(ly, 'offset', x=f'{-(0.62 * len(label) + 0.28) * em / 2:.2f}', y='3')
            return


def chord_at(measure, at, voice=0):
    """The first chord or rest of a voice of the measure that starts at `at` (a fraction of a whole note) or later."""
    t = Fraction(0)
    for el, length in chord_lengths(measure, voice):
        if t >= at and el.tag != 'location':
            return el
        t += length
    return None


ORDER_PLACE = {name: (k // 2, k % 2) for names in ORDER.values() for k, name in enumerate(names)}


def marks_mscx(score, spec, nums):
    """Dynamics, hairpins, fermatas and texts on the top staff, where the sheet prints them."""
    staffs = staves(score)
    by_bar = {}
    for m, n in zip(staffs[0].findall('Measure'), nums):
        by_bar.setdefault(n, m)
    lower_bar = {}
    if len(staffs) > 1:
        for m, n in zip(staffs[1].findall('Measure'), nums):
            lower_bar.setdefault(n, m)
    for mk in spec.get('marks', []):
        what = mk['what']
        # `f lower`, `<3/2 lower`: the mark of the second staff, where the sheet prints it there too (men's 35);
        # `f lower-below`: under that staff (men's "Sus pe boltă": the basses' mf and second hairpin)
        # `>7/8 bottom`: over the lower staff's lower voice, which a `split-lower` moves to a staff of its own (song
        # 19's basses, bar 25), the mark written into that voice so it goes with it
        placing = 'above'
        # `mf beside`: the dynamic to the left of the words printed above the staff, on their line (song 25's "mf În")
        beside = what.endswith(' beside')
        if beside:
            what = what.rsplit(' ', 1)[0].strip()
        lower = what.endswith(' lower') or what.endswith(' lower-below') or what.endswith(' bottom')
        vi = 1 if what.endswith(' bottom') else 0
        if lower:
            placing = 'below' if what.endswith('-below') else 'above'
            what = what.rsplit(' ', 1)[0].strip()
        bars = lower_bar if lower else by_bar
        m = bars[mk['bar']]
        v = m.findall('voice')[vi]
        target = chord_at(m, mk['at'], vi)
        at_index = list(v).index(target) if target is not None else len(v)
        if what in DYNAMICS:
            d = ET.Element('Dynamic')
            ET.SubElement(d, 'subtype').text = what
            ET.SubElement(d, 'placement').text = placing
            if beside:
                ET.SubElement(d, 'offset', x='-3.2', y='-3.5')
            v.insert(at_index, d)
        elif what.startswith('<') or what.startswith('>'):
            length = Fraction(what[1:]) if what[1:] else Fraction(1, 2)
            sp = ET.Element('Spanner', type='HairPin')
            hp = ET.SubElement(sp, 'HairPin')
            ET.SubElement(hp, 'subtype').text = '0' if what[0] == '<' else '1'
            ET.SubElement(hp, 'placement').text = placing
            nx = ET.SubElement(sp, 'next')
            loc = ET.SubElement(nx, 'location')
            ET.SubElement(loc, 'fractions').text = f'{length.numerator}/{length.denominator}'
            v.insert(at_index, sp)
            # its end, `length` later
            end_bar, end_at = mk['bar'], mk['at'] + length
            em = bars[end_bar]
            sizes = [l for _, l in chord_lengths(em, 0)]
            while end_at >= sum(sizes) and end_bar + 1 in bars:
                end_at -= sum(sizes)
                end_bar += 1
                em = bars[end_bar]
                sizes = [l for _, l in chord_lengths(em, 0)]
            ev = em.findall('voice')[vi]
            et = chord_at(em, end_at, vi)
            end_sp = ET.Element('Spanner', type='HairPin')
            pv = ET.SubElement(end_sp, 'prev')
            loc = ET.SubElement(pv, 'location')
            ET.SubElement(loc, 'fractions').text = f'-{length.numerator}/{length.denominator}'
            ev.insert(list(ev).index(et) if et is not None else len(ev), end_sp)
        elif what.split('/')[0] in ('tenuto', 'accent'):
            # On every voice's note at that point (tenuto/Bass: that voice's alone), above the upper voice of a
            # staff and below the lower, as printed (song 41, bar 29; song 27's accent, bar 27)
            only = what.split('/')[1] if '/' in what else None
            artic = 'articTenuto' if what.split('/')[0] == 'tenuto' else 'articAccent'
            for si, st_ in enumerate(staffs):
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    for vi, v2 in enumerate(m2.findall('voice')[:2]):
                        if only is not None and ORDER_PLACE.get(only) != (si, vi):
                            continue
                        t2 = chord_at(m2, mk['at'], vi)
                        if t2 is None or t2.tag != 'Chord' or t2.find('Articulation') is not None:
                            continue
                        a = ET.Element('Articulation')
                        ET.SubElement(a, 'subtype').text = artic + ('Above' if vi == 0 else 'Below')
                        t2.insert(0, a)
                    break
        elif what.split('/')[0] == 'fermata':
            # On every staff of the bar, over the top voice and under the lower, as printed; or over one voice
            # (fermata/Bass: the voice's place on the two staves, its staff's upper or lower voice).
            only = None
            if '/' in what and what.split('/')[1] in spec.get('solo', []):
                # a solo voice's: its staff is the score's last until compose.solo_on_top moves it (song 82)
                only = (len(staffs) - 1, spec['solo'].index(what.split('/')[1]))
            elif '/' in what:
                k = next(names.index(what.split('/')[1]) for names in ORDER.values() if what.split('/')[1] in names)
                only = (k // 2, k % 2)
            for si, st_ in enumerate(staffs):
                if only is not None and si != only[0]:
                    continue
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    for vi, v2 in enumerate(m2.findall('voice')[:2]):
                        if only is not None and vi != only[1]:
                            continue
                        t2 = chord_at(m2, mk['at'], vi)
                        if t2 is None:
                            continue
                        idx = list(v2).index(t2)
                        before = list(v2)[:idx]
                        own = []  # the chord's own marks: those after the voice's previous chord or rest
                        while before and before[-1].tag not in ('Chord', 'Rest'):
                            own.append(before.pop())
                        if any(x.tag == 'Fermata' for x in own):
                            continue  # the file has it already
                        f = ET.Element('Fermata')
                        ET.SubElement(f, 'subtype').text = 'fermataAbove' if vi == 0 else 'fermataBelow'
                        v2.insert(idx, f)
                    break
        elif what in ('breath', 'breath upper'):
            # A breath mark (the sheet's comma) after the note before that point, over every staff (men's 4), over
            # the top staff alone (`breath upper`, song 19) or the second alone (`breath lower`, song 75's tenors)
            for st_ in staffs[1:2] if lower else staffs[:1] if what.endswith('upper') else staffs:
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    v2 = m2.find('voice')
                    t2 = chord_at(m2, mk['at'])
                    br = ET.Element('Breath')
                    ET.SubElement(br, 'subtype').text = 'breathMarkComma'
                    v2.insert(list(v2).index(t2) if t2 is not None else len(v2), br)
                    break
        elif what.startswith('text:'):
            st = ET.Element('StaffText')
            if any(o is not mk and (o['bar'], o['at']) == (mk['bar'], mk['at']) and o['what'] in DYNAMICS
                   for o in spec['marks']):
                # Beside the dynamic at its note, as a sheet prints `f Marciale` (stacked above it otherwise), and
                # laid out before a `text:` at that note, which then stands over both (song 19, bar 49: "Trio: …"
                # over "pp Dolcissimo")
                ET.SubElement(st, 'offset', x='2.5', y='0')
                while at_index and v[at_index - 1].tag in ('StaffText', 'Dynamic'):
                    at_index -= 1
            tx = ET.SubElement(st, 'text')
            b = ET.SubElement(tx, 'b')
            i = ET.SubElement(b, 'i')
            i.text = what[5:]
            v.insert(at_index, st)


def hide_staff(score, spec, info, nums):
    """A voice's staff left out where the sheet prints it empty: those bars' notes hidden, the staff hidden as empty."""
    staffs = staves(score)
    for name, a, b in spec.get('hide_staff', []):
        p = find_voice(info, name)
        st = staffs[p['mstaff']]
        for m, n in zip(st.findall('Measure'), nums):
            if a <= n <= b:
                for v in m.findall('voice'):
                    for el in list(v):
                        if el.tag in ('Chord', 'Rest'):
                            hide(el)


def stems_up(score, spec, info, nums):
    """A voice's stems turned up or down in those bars, as the sheet prints a staff's chords on one stem (song 19's
    piano bars, 35-36, where the men's staff goes down by itself; bars 89 and 93, the men's chord in the tenors'
    voice, stems down)."""
    staffs = staves(score)
    for name, a, b, way in spec.get('stems_up', []):
        p = find_voice(info, name)
        for m, n in zip(staffs[p['mstaff']].findall('Measure'), nums):
            if not a <= n <= b:
                continue
            v = m.findall('voice')[voice_of(p)]
            for ch in v.findall('Chord'):
                for old in ch.findall('StemDirection'):
                    ch.remove(old)
                sd = ET.Element('StemDirection')
                sd.text = way
                dt = ch.find('durationType')
                ch.insert(list(ch).index(dt) + 1, sd)


def untie_mscx(score, spec, info, nums):
    """Ties the choir's file has where the sheet has none."""
    staffs = staves(score)
    for name, bars in spec.get('untie', []):
        p = find_voice(info, name)
        voice = voice_of(p)
        ms = staffs[p['mstaff']].findall('Measure')
        for k, (m, n) in enumerate(zip(ms, nums)):
            if n not in bars:
                continue
            vs = m.findall('voice')
            if voice < len(vs):
                for note in vs[voice].iter('Note'):
                    for sp in note.findall("Spanner[@type='Tie']"):
                        note.remove(sp)
            # a tie from the bar's last note ends on the next bar's first chord
            if k + 1 < len(ms):
                nv = ms[k + 1].findall('voice')
                first = next((c for c in nv[voice] if c.tag == 'Chord'), None) if voice < len(nv) else None
                if first is not None:
                    for note in first.findall('Note'):
                        for sp in note.findall("Spanner[@type='Tie']"):
                            if sp.find('prev') is not None:
                                note.remove(sp)


def notes(path, staff, voice):
    """A voice's sung notes bar by bar, for writing its words."""
    names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
    files = read_mscz(path)
    staffs = staves(ET.fromstring(files[main_name(files)]).find('Score'))
    for m, n in zip(staffs[staff].findall('Measure'), bar_numbers(staffs[0].findall('Measure'))):
        cs = sung_chords(m, voice)
        print(n, len(cs), ' '.join(names[int(c.find('Note').findtext('pitch')) % 12] for c in cs))
